import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoleDetail } from "@/components/paths/role-detail";
import { ROLE_BY_ID, ROLES } from "@/lib/domain/roles";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ROLES.map((r) => ({ slug: r.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const r = ROLE_BY_ID[(await params).slug]; return r ? { title: r.label, description: r.summary } : {}; }
export default async function Page({ params }: Props) { const { slug } = await params; if (!ROLE_BY_ID[slug]) notFound(); return <RoleDetail id={slug} />; }
