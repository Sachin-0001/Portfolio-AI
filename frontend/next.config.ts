import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  images: { remotePatterns: [new URL("https://avatars.githubusercontent.com/u/168210869?v=4")] },
  // The résumé URL goes to the Drive file. An empty RESUME_DRIVE_FILE_ID serves the PDF in public/ instead
  redirects: async () => {
    const id = process.env.RESUME_DRIVE_FILE_ID ?? "14Ycn7nWU6iFSWLlh1vX6khnpqzlphkky";
    return id
      ? [{ source: "/Sachin_Suresh.pdf", destination: `https://drive.google.com/file/d/${id}/view`, permanent: false }]
      : [];
  },
};

export default nextConfig;
