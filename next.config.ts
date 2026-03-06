const nextConfig: import('next').NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'zpdyiwcvdkdgglywmztm.supabase.co',
      },
    ],
  },
};

export default nextConfig;
