import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HomePage() {
  return <main />;
}
