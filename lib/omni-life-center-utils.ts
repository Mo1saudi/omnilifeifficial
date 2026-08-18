export type LifeTask = {
  id: string;
  done: boolean;
  energy: "high" | "medium" | "low";
};

export function buildFrictionSteps(taskId: string, isArabic: boolean) {
  return [
    {
      id: `${taskId}-1`,
      title: isArabic ? "افتح الملف أو المساحة المطلوبة" : "Open the relevant file or space",
      done: false,
    },
    {
      id: `${taskId}-2`,
      title: isArabic ? "اكتب أول سطر فقط" : "Write just the first line",
      done: false,
    },
    {
      id: `${taskId}-3`,
      title: isArabic ? "استمر لدقيقتين إضافيتين" : "Continue for two more minutes",
      done: false,
    },
  ];
}

export function filterLifeTasks<T extends LifeTask>(tasks: T[], filter: string) {
  if (filter === "pending") return tasks.filter((task) => !task.done);
  if (filter === "done") return tasks.filter((task) => task.done);
  if (filter === "high" || filter === "medium" || filter === "low") return tasks.filter((task) => task.energy === filter);
  return tasks;
}

export function getAdvisorResponse(query: string, isArabic: boolean, waterMl: number) {
  const lower = query.toLowerCase();
  if (lower.includes("تسويف") || lower.includes("تأجيل") || lower.includes("procrastination")) {
    return isArabic
      ? "ابدأ بأقل خطوة ممكنة الآن: افتح الملف، ضع عنوانًا، ثم خصّص دقيقتين فقط. أنت لا تحتاج إلى الحماس قبل البدء."
      : "Start with the smallest possible action: open the file, write a title, then commit to only two minutes. You do not need motivation before beginning.";
  }
  if (lower.includes("ماء") || lower.includes("ترطيب") || lower.includes("water") || lower.includes("hydration")) {
    return isArabic
      ? `لقد سجلت ${waterMl} مل حتى الآن. أضف 250 مل الآن ثم ضع كوبًا قريبًا منك للساعة التالية.`
      : `You have logged ${waterMl} ml so far. Add 250 ml now, then keep a glass nearby for the next hour.`;
  }
  if (lower.includes("مال") || lower.includes("اشتراك") || lower.includes("فكرة") || lower.includes("finance") || lower.includes("idea")) {
    return isArabic
      ? "راجع العناصر المعلّمة في رادار الديتوكس. كل فكرة قديمة تحتاج قرارًا بسيطًا: تنفيذها هذا الأسبوع أو أرشفتها بلا ذنب."
      : "Review the flagged items in the detox radar. Each older idea only needs one simple decision: execute it this week or archive it without guilt.";
  }
  return isArabic
    ? "مؤشر طاقتك مرتفع اليوم. اختر مهمة واحدة عالية الأثر، فعّل جلسة Zen قصيرة، ثم أعد التقييم بعد 25 دقيقة."
    : "Your energy index is high today. Choose one high-impact task, start a short Zen session, then reassess after 25 minutes.";
}
