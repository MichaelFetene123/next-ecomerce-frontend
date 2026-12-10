import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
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
          borderRadius: '40px',
          color: '#171717',
          fontSize: '108px',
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
