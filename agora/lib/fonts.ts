import localFont from 'next/font/local';

export const quadrillion = localFont({
  src: [
    {
      path: '../../font/quadrillion/Quadrillion Sb.otf',
      weight: '600',
      style: 'normal',
    },
    {
      path: '../../font/quadrillion/Quadrillion Sb It.otf',
      weight: '600',
      style: 'italic',
    },
  ],
  variable: '--font-quadrillion',
  display: 'swap',
});

export const bastore = localFont({
  src: '../../font/bastore/Bastore.ttf',
  variable: '--font-bastore',
  display: 'swap',
});
