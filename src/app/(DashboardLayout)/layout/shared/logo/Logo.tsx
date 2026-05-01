'use client'

import Image from "next/image";
import Link from 'next/link';

const Logo = ({ link = true }: { link?: boolean }) => {
  const content = (
    <Image src={"/images/logos/logo.png"} alt="logo" width={40} height={40} />
  );

  if (link) {
    return <Link href={'/'}>{content}</Link>;
  }

  return content;
}

export default Logo
