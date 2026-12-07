const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : null;
}

export class ApiError extends Error {
  status: number;
  response: { data?: unknown };

  constructor(message: string, status: number, response: { data?: unknown }) {
    super(message);
    this.status = status;
    this.response = response;
  }
}

async function fetchClient<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T }> {
  const url = new URL(endpoint, BASE_URL);

  const headers = new Headers(options.headers);
  headers.set("X-Requested-With", "XMLHttpRequest");
  headers.set("Accept", "application/json");
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const xsrfToken = getCookie("XSRF-TOKEN");
  if (xsrfToken) {
    headers.set("X-XSRF-TOKEN", xsrfToken);
  }

  const response = await fetch(url.toString(), {
    ...options,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    let responseData = null;
    try {
      responseData = await response.json();
    } catch {
      // Not JSON
    }
    throw new ApiError(
      `HTTP error! status: ${response.status}`,
      response.status,
      { data: responseData }
    );
  }

  if (response.status === 204) {
    return { data: {} as T };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Empty or non-JSON response
  }
  return { data: data as T };
}

export const apiClient = {
  get: <T>(url: string, config?: { params?: object }) => {
    let finalUrl = url;
    if (config?.params) {
      const searchParams = new URLSearchParams();
      Object.entries(config.params as Record<string, unknown>).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          searchParams.append(key, String(value));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        finalUrl += `?${queryString}`;
      }
    }
    return fetchClient<T>(finalUrl, { method: "GET" });
  },
  post: <T>(url: string, data?: unknown) => {
    return fetchClient<T>(url, {
      method: "POST",
      body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });
  },
  patch: <T>(url: string, data?: unknown) => {
    return fetchClient<T>(url, {
      method: "PATCH",
      body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });
  },
  put: <T>(url: string, data?: unknown) => {
    return fetchClient<T>(url, {
      method: "PUT",
      body: data ? (data instanceof FormData ? data : JSON.stringify(data)) : undefined,
    });
  },
  delete: <T>(url: string) => {
    return fetchClient<T>(url, { method: "DELETE" });
  },
  upload: <T>(
    endpoint: string,
    formData: FormData,
    onProgress?: (percent: number) => void
  ): Promise<{ data: T }> => {
    return new Promise((resolve, reject) => {
      const url = new URL(endpoint, BASE_URL);
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url.toString(), true);
      xhr.timeout = 0;
      xhr.withCredentials = true;
      xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");
      xhr.setRequestHeader("Accept", "application/json");

      const xsrfToken = getCookie("XSRF-TOKEN");
      if (xsrfToken) {
        xhr.setRequestHeader("X-XSRF-TOKEN", xsrfToken);
      }

      if (onProgress) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            onProgress(Math.round((event.loaded / event.total) * 100));
          }
        };
      }

      xhr.onload = () => {
        let responseData: unknown = null;
        try {
          responseData = xhr.responseText ? JSON.parse(xhr.responseText) : null;
        } catch {
          // Not JSON
        }

        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ data: responseData as T });
        } else {
          reject(
            new ApiError(
              `HTTP error! status: ${xhr.status}`,
              xhr.status,
              { data: responseData }
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new ApiError(
            "Network error while uploading file. Please check your connection and try again.",
            0,
            {}
          )
        );
      };

      xhr.onabort = () => {
        reject(new ApiError("Upload was cancelled.", 0, {}));
      };

      xhr.send(formData);
    });
  },

  /**
   * Upload large images or videos in 10MB chunks concurrently (4 parallel streams)
   * with automatic per-chunk retry, then assemble & optimize via ImageKit on the server.
   */
  uploadChunked: async (
    file: File,
    options: {
      kind: "image" | "video";
      subDirectory: "homepage" | "videos" | "products";
      onProgress?: (percent: number) => void;
    }
  ): Promise<{ path: string; url: string; size: number }> => {
    const mimeType =
      file.type ||
      (options.kind === "video" ? "video/mp4" : "image/jpeg");

    if (!getCookie("XSRF-TOKEN")) {
      await initializeCsrf();
    }

    const initialChunkSize = 8 * 1024 * 1024;
    const totalChunks = Math.max(1, Math.ceil(file.size / initialChunkSize));

    const initRes = await apiClient.post<{
      data: {
        upload_id: string;
        chunk_size: number;
      };
    }>("/api/admin/uploads/init", {
      filename: file.name,
      total_size: file.size,
      total_chunks: totalChunks,
      mime_type: mimeType,
      kind: options.kind,
      sub_directory: options.subDirectory,
    });

    const { upload_id, chunk_size } = initRes.data.data;
    const effectiveTotalChunks = Math.max(1, Math.ceil(file.size / chunk_size));
    const totalBytes = Math.max(file.size, 1);
    const chunkLoaded = new Array<number>(effectiveTotalChunks).fill(0);
    let maxReported = 0;

    const reportOverallProgress = () => {
      if (!options.onProgress) return;
      const totalLoaded = chunkLoaded.reduce((sum, n) => sum + n, 0);
      const overall = Math.min(95, Math.round((totalLoaded / totalBytes) * 95));
      if (overall > maxReported) {
        maxReported = overall;
        options.onProgress(overall);
      }
    };

    const uploadSingleChunk = async (chunkIndex: number): Promise<void> => {
      const start = chunkIndex * chunk_size;
      const end = Math.min(start + chunk_size, file.size);
      const chunkBytes = end - start;
      const blob = file.slice(start, end);

      let lastError: unknown;
      for (let attempt = 1; attempt <= 4; attempt++) {
        try {
          const chunkForm = new FormData();
          chunkForm.append("chunk_index", String(chunkIndex));
          chunkForm.append("chunk", blob, `${file.name}.part${chunkIndex}`);

          await apiClient.upload(
            `/api/admin/uploads/${encodeURIComponent(upload_id)}/chunk`,
            chunkForm,
            (chunkPercent) => {
              chunkLoaded[chunkIndex] = (chunkBytes * chunkPercent) / 100;
              reportOverallProgress();
            }
          );
          chunkLoaded[chunkIndex] = chunkBytes;
          reportOverallProgress();
          return;
        } catch (err) {
          lastError = err;
          chunkLoaded[chunkIndex] = 0;
          if (err instanceof ApiError && err.status > 0 && err.status < 500 && err.status !== 429) {
            throw err;
          }
          if (attempt < 4) {
            await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
          }
        }
      }

      throw lastError;
    };

    const concurrency = Math.min(3, effectiveTotalChunks);
    let nextIndex = 0;

    const worker = async () => {
      while (nextIndex < effectiveTotalChunks) {
        const current = nextIndex++;
        await uploadSingleChunk(current);
      }
    };

    await Promise.all(Array.from({ length: concurrency }, () => worker()));

    options.onProgress?.(96);

    const completeRes = await apiClient.post<{
      message: string;
      data: { path: string; url: string; size: number };
    }>(`/api/admin/uploads/${encodeURIComponent(upload_id)}/complete`, {});

    options.onProgress?.(100);

    return completeRes.data.data;
  },
};

export const CHUNKED_UPLOAD_THRESHOLD = 4 * 1024 * 1024;

export const initializeCsrf = async (): Promise<void> => {
  try {
    await apiClient.get("/sanctum/csrf-cookie");
    console.log("CSRF cookie initialized successfully");
  } catch (error) {
    console.error("Error initializing CSRF cookie:", error);
    throw error;
  }
};
