import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { FeedbackClient } from "@/components/modules/feedback-client";

export const dynamic = "force-dynamic";

export default async function FeedbackPage() {
  const user = (await getSession())!;
  const feedback = await db.feedback.findMany({
    where: user.role === "PUBLIC" ? { userId: user.id } : {},
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <FeedbackClient initialData={JSON.parse(JSON.stringify(feedback))} role={user.role} />
  );
}
