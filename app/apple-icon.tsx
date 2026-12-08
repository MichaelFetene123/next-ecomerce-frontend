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
          background: '#0B1D3A',
          borderRadius: '36px',
          padding: '12px',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#F5D6A7',
            borderRadius: '28px',
            color: '#0B1D3A',
            fontSize: '102px',
            fontWeight: 800,
            fontFamily: 'Georgia, serif',
          }}
        >
          W
        </div>
      </div>
    ),
    { ...size }
  );
}
