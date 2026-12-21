import {setRequestLocale} from "next-intl/server";
import type {Locale} from "@/i18n/routing";
import {createPageMetadata} from "@/lib/seo";
import {dreamCopy, dreamPath} from "@/content/site/after-hours";
import {Dream} from "@/components/after-hours/Dream";

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  return createPageMetadata(dreamPath, {
    title: "The Dream · After Hours",
    description: dreamCopy[locale].description,
    image: "/media/after-hours/share.jpg",
  }, locale);
}

export default async function TheDream({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  return <Dream locale={locale} copy={dreamCopy[locale]}/>;
}
