import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useLang } from "../lib/i18n";

export default function BackLink({ to = "/" }: { to?: string }) {
  const { t } = useLang();
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden /> {t("back")}
    </Link>
  );
}
