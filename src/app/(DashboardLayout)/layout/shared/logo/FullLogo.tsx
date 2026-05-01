"use client";

import Image from "next/image";
import Link from "next/link";

const FullLogo = ({ link = true }: { link?: boolean }) => {
  const content = (
    <>
      {/* Dark Logo */}
      <Image
        src="/images/logos/logo.png?v=1"
        alt="logo"
        width={150}
        height={50}
        className="block dark:hidden"
        style={{ objectFit: 'contain' }}
      />
      <Image
        src="/images/logos/logo.png?v=1"
        alt="logo"
        width={150}
        height={50}
        className="hidden dark:block"
        style={{ objectFit: 'contain' }}
      />
    </>
  );

  if (link) {
    return <Link href={"/"}>{content}</Link>;
  }

  return content;
};

export default FullLogo;
