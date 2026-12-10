import { ImageResponse } from 'next/og';

export const size = {
  width: 192,
  height: 192,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F3D5A3',
          borderRadius: '44px',
          color: '#171717',
          fontSize: '116px',
          fontWeight: 700,
          fontFamily: 'Georgia, serif',
        }}
      >
        W
      </div>
    ),
    { ...size }
  );
}
