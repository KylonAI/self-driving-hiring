import type { Lang } from "./types";

type Pair = { zh: string; en: string };

/** Interface text. Field labels match the App definition (zh) so Data Viewer and the App agree. */
export const UI = {
  calendar: { zh: "日历", en: "Calendar" },
  scoreOverview: { zh: "评分总览", en: "Scores" },
  scoresTab: { zh: "打分", en: "Scores" },
  calibrationTab: { zh: "校准记录", en: "Calibrations" },
  noScores: { zh: "还没有面完的面试", en: "No completed interviews yet" },
  noCalibrations: { zh: "还没有校准记录", en: "No calibrations yet" },
  interviews: { zh: "面试", en: "Interviews" },
  candidates: { zh: "候选人", en: "Candidates" },
  rubric: { zh: "评分标准", en: "Rubric" },
  today: { zh: "今天", en: "Today" },
  day: { zh: "日", en: "Day" },
  week: { zh: "周", en: "Week" },
  month: { zh: "月", en: "Month" },
  prev: { zh: "上一段", en: "Previous" },
  next: { zh: "下一段", en: "Next" },
  allStatuses: { zh: "全部状态", en: "All statuses" },
  timeZone: { zh: "时区", en: "Time zone" },
  noInterviews: { zh: "这段时间没有面试", en: "No interviews in this range" },
  noInterviewsHint: {
    zh: "Cal.com 上的面试预约会自动出现在这里。",
    en: "Interviews booked on Cal.com show up here automatically.",
  },
  loadError: { zh: "加载失败", en: "Could not load" },
  notFound: { zh: "找不到这条记录", en: "Record not found" },
  back: { zh: "返回", en: "Back" },
  discuss: { zh: "在线程里讨论", en: "Discuss in thread" },
  open: { zh: "打开", en: "Open" },
  joinMeet: { zh: "会议链接", en: "Meeting link" },
  calendarEvent: { zh: "日历日程", en: "Calendar event" },
  recap: { zh: "纪要原文", en: "Recap source" },
  basics: { zh: "基本信息", en: "Details" },
  interviewerScores: { zh: "面试官打分", en: "Interviewer scores" },
  aiReview: { zh: "Agent 初评", en: "Agent first pass" },
  calibration: { zh: "校准", en: "Calibration" },
  edit: { zh: "编辑", en: "Edit" },
  save: { zh: "保存", en: "Save" },
  saving: { zh: "保存中…", en: "Saving…" },
  cancel: { zh: "取消", en: "Cancel" },
  saved: { zh: "已保存", en: "Saved" },
  saveFailed: { zh: "保存失败", en: "Save failed" },
  empty: { zh: "未填", en: "Not set" },
  none: { zh: "无", en: "None" },
  translatedNote: {
    zh: "机器翻译，原文是英文",
    en: "Machine-translated from Chinese",
  },
  translatingNote: {
    zh: "正在翻译，先显示原文",
    en: "Translating, showing the original for now",
  },
  showOriginal: { zh: "看原文", en: "Show original" },
  showTranslation: { zh: "看译文", en: "Show translation" },
  interviewsOfCandidate: { zh: "面试记录", en: "Interviews" },
  resume: { zh: "简历", en: "Resume" },
  hiringThread: { zh: "#hiring 线程", en: "#hiring thread" },
  calibrationThread: { zh: "校准线程", en: "Calibration thread" },
  activeRubric: { zh: "在用", en: "Active" },
  minutes: { zh: "分钟", en: "min" },
  allDay: { zh: "全天", en: "All day" },
  more: { zh: "还有 {n} 场", en: "+{n} more" },
  unknownCandidate: { zh: "未关联候选人", en: "No candidate linked" },
  dimension: { zh: "维度", en: "Dimension" },
  interviewer: { zh: "面试官", en: "Interviewer" },
  ai: { zh: "初评", en: "First pass" },
  aiOriginal: { zh: "初评原始总分", en: "First-pass original" },
  rubricVersionUsed: { zh: "评分标准版本", en: "Rubric version" },
} satisfies Record<string, Pair>;

export type UiKey = keyof typeof UI;

export const FIELD_LABELS: Record<string, Record<string, Pair>> = {
  interviews: {
    title: { zh: "面试", en: "Interview" },
    candidate_id: { zh: "候选人", en: "Candidate" },
    start_at: { zh: "开始时间", en: "Start" },
    end_at: { zh: "结束时间", en: "End" },
    status: { zh: "状态", en: "Status" },
    interviewer: { zh: "面试官", en: "Interviewer" },
    round: { zh: "轮次", en: "Round" },
    meet_url: { zh: "会议链接", en: "Meeting link" },
    calendar_url: { zh: "日历日程", en: "Calendar event" },
    prep_notes: { zh: "面前要问", en: "Questions to ask" },
    meeting_summary: { zh: "会议纪要", en: "Meeting summary" },
    summary_source_url: { zh: "纪要原文", en: "Recap source" },
    score_role_fit: { zh: "岗位匹配", en: "Role fit" },
    score_ai_fluency: { zh: "AI 工具熟练度", en: "AI tool fluency" },
    score_communication: { zh: "沟通表达", en: "Communication" },
    score_ownership: { zh: "主动性/执行", en: "Ownership" },
    overall_score: { zh: "总分", en: "Overall" },
    recommendation: { zh: "结论", en: "Recommendation" },
    review_notes: { zh: "面试官评语", en: "Interviewer notes" },
    ai_score: { zh: "初评分", en: "First-pass score" },
    ai_score_original: { zh: "初评原始总分", en: "First-pass original" },
    ai_role_fit: { zh: "初评·岗位匹配", en: "First pass: role fit" },
    ai_ai_fluency: { zh: "初评·AI 工具熟练度", en: "First pass: AI tool fluency" },
    ai_communication: { zh: "初评·沟通表达", en: "First pass: communication" },
    ai_ownership: { zh: "初评·主动性/执行", en: "First pass: ownership" },
    calibration_thread_url: { zh: "校准线程", en: "Calibration thread" },
    ai_review: { zh: "Agent 初评", en: "Agent first pass" },
    rubric_version: { zh: "评分标准版本", en: "Rubric version" },
    calibration_status: { zh: "校准", en: "Calibration" },
    calibration_cause: { zh: "初评偏在哪", en: "Where the first pass was off" },
    calibration_note: { zh: "校准说明", en: "Calibration note" },
    calibration_used_in: { zh: "已用于标准版本", en: "Used in rubric version" },
  },
  candidates: {
    name: { zh: "姓名", en: "Name" },
    stage: { zh: "阶段", en: "Stage" },
    role: { zh: "岗位", en: "Role" },
    email: { zh: "邮箱", en: "Email" },
    source: { zh: "来源", en: "Source" },
    owner: { zh: "负责人", en: "Owner" },
    location: { zh: "所在地", en: "Location" },
    education: { zh: "学历", en: "Education" },
    background: { zh: "背景", en: "Background" },
    resume_url: { zh: "简历", en: "Resume" },
    hiring_thread_url: { zh: "#hiring 线程", en: "#hiring thread" },
    notes: { zh: "备注", en: "Notes" },
    created_at: { zh: "创建", en: "Created" },
  },
  rubric_versions: {
    version: { zh: "版本", en: "Version" },
    status: { zh: "状态", en: "Status" },
    rubric: { zh: "评分标准", en: "Rubric" },
    change_reason: { zh: "为什么改", en: "Why it changed" },
    calibrations_used: { zh: "依据的校准", en: "Calibrations used" },
    approved_by: { zh: "批准人", en: "Approved by" },
    approved_at: { zh: "批准时间", en: "Approved at" },
    agreement: { zh: "面试官和初评一致率", en: "Interviewer and first-pass agreement" },
  },
};

type OptionDef = { id: string; color?: string; zh: string; en: string };

export const OPTIONS: Record<string, OptionDef[]> = {
  "interviews.status": [
    { id: "scheduled", color: "blue", zh: "已约", en: "Scheduled" },
    { id: "done", color: "green", zh: "已面", en: "Done" },
    { id: "no_show", color: "orange", zh: "未出席", en: "No-show" },
    { id: "cancelled", color: "amber", zh: "已取消", en: "Cancelled" },
  ],
  "interviews.round": [
    { id: "r1", zh: "一面", en: "Round 1" },
    { id: "r2", zh: "二面", en: "Round 2" },
    { id: "r3", zh: "终面", en: "Final" },
  ],
  "interviews.recommendation": [
    { id: "strong_yes", color: "green", zh: "强烈推荐", en: "Strong yes" },
    { id: "yes", color: "teal", zh: "推荐", en: "Yes" },
    { id: "hold", color: "amber", zh: "待定", en: "Hold" },
    { id: "no", color: "red", zh: "不推荐", en: "No" },
  ],
  "interviews.calibration_status": [
    { id: "consistent", color: "green", zh: "一致", en: "Consistent" },
    { id: "pending", color: "orange", zh: "待校准", en: "Pending" },
    { id: "answered", color: "blue", zh: "已校准", en: "Calibrated" },
    { id: "exception", color: "purple", zh: "特例", en: "Exception" },
  ],
  "interviews.calibration_cause": [
    { id: "self_report", zh: "把自述当成了可验证的结果", en: "Took self-reported claims as verified results" },
    { id: "junior_or_dated", zh: "没看出经历偏 junior 或过时", en: "Missed that experience was junior or dated" },
    { id: "blocker", zh: "没算地点/时间/签证等卡点", en: "Missed blockers (location, timing, visa)" },
    { id: "missed_highlight", zh: "漏看了亮点，打低了", en: "Missed a highlight, scored too low" },
    { id: "exception", zh: "特例，不改标准", en: "Exception, rubric unchanged" },
    { id: "other", zh: "其他", en: "Other" },
  ],
  "candidates.stage": [
    { id: "new", color: "cyan", zh: "新申请", en: "New" },
    { id: "invited", color: "blue", zh: "已发邀约", en: "Invited" },
    { id: "scheduled", color: "blue", zh: "已约面", en: "Scheduled" },
    { id: "interviewed", color: "teal", zh: "已面试", en: "Interviewed" },
    { id: "next_round", color: "purple", zh: "下一轮", en: "Next round" },
    { id: "offer", color: "green", zh: "Offer", en: "Offer" },
    { id: "on_hold", color: "amber", zh: "待定", en: "On hold" },
    { id: "not_fit", color: "red", zh: "不合适", en: "Not a fit" },
  ],
  "candidates.role": [
    { id: "gtm_intern", zh: "GTM Engineer / GTM 实习", en: "GTM Engineer intern" },
    { id: "fde", zh: "FDE", en: "FDE" },
    { id: "fde_intern", zh: "FDE 实习", en: "FDE intern" },
    { id: "ai_product", zh: "AI 产品", en: "AI product" },
    { id: "product_ft", zh: "产品（社招）", en: "Product (full-time)" },
    { id: "sales", zh: "销售", en: "Sales" },
    { id: "intern_other", zh: "其他实习", en: "Other internship" },
  ],
  "candidates.source": [
    { id: "careers_form", zh: "官网申请表", en: "Careers form" },
    { id: "email_team", zh: "邮件（团队成员）", en: "Email to a teammate" },
    { id: "email_hr", zh: "邮件（招聘邮箱）", en: "Email to the hiring inbox" },
    { id: "referral", zh: "内推/转来", en: "Referral" },
    { id: "booking_page", zh: "预约页面", en: "Booking page" },
    { id: "other", zh: "其他", en: "Other" },
  ],
  "rubric_versions.status": [
    { id: "draft", color: "orange", zh: "待批", en: "Awaiting approval" },
    { id: "active", color: "green", zh: "在用", en: "Active" },
    { id: "retired", color: "amber", zh: "已停用", en: "Retired" },
  ],
};

export function t(lang: Lang, key: UiKey, vars?: Record<string, string | number>) {
  let text: string = UI[key][lang];
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replace(`{${name}}`, String(value));
  return text;
}

export function fieldLabel(lang: Lang, entity: string, field: string) {
  return FIELD_LABELS[entity]?.[field]?.[lang] ?? field;
}

export function optionsFor(lang: Lang, entity: string, field: string) {
  return (OPTIONS[`${entity}.${field}`] ?? []).map((option) => ({
    id: option.id,
    label: option[lang],
    ...(option.color ? { color: option.color } : {}),
  }));
}

export function optionLabel(lang: Lang, entity: string, field: string, id: string | null | undefined) {
  if (!id) return null;
  const option = OPTIONS[`${entity}.${field}`]?.find((item) => item.id === id);
  return option ? option[lang] : id;
}

export function optionColor(entity: string, field: string, id: string | null | undefined) {
  if (!id) return undefined;
  return OPTIONS[`${entity}.${field}`]?.find((item) => item.id === id)?.color;
}

export function locale(lang: Lang) {
  return lang === "zh" ? "zh-CN" : "en-US";
}
