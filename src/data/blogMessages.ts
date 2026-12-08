export interface BlogMessage {
  id: string;
  title: string;
  scripture: string;
  scriptureText?: string;
  speaker: string;
  series: string;
  date: string;
  readTime: string;
  paragraphs: string[];
  declaration?: string;
  closingNote?: string;
  isCustom?: boolean;
}

const STORAGE_KEY = 'llc_message_blog_posts_v2';

export const DEFAULT_BLOG_MESSAGES: BlogMessage[] = [
  {
    id: 'divinely-equipped',
    title: 'Divinely Equipped',
    scripture: 'Ephesians 1:3 (KJV)',
    scriptureText:
      'Blessed be the God and Father of our Lord Jesus Christ, who hath blessed us with all spiritual blessings in heavenly places in Christ:',
    speaker: 'Pst. Segun Makinde',
    series: 'Church Extract',
    date: 'December 2026',
    readTime: '3 min read',
    paragraphs: [
      '“I am divinely equipped” is a confession of your spirit. God will prepare your spirit for the work He has called you to do. Enter life with the confidence that the Lord is fighting for you and that He has equipped you to claim victory in His name.',
      'Our spiritual growth largely depends upon our constant affirmation of what God has declared and what we are to the Father in Christ. “I am divinely equipped” is preceded by the confession of your mind to build your belief to act, and it is confessing out loud what we are spiritually equipped with.',
      'God will not send you if He has not equipped you for the vision He has given you. I want you to work with the living force in the Word to be divinely equipped unto salvation. Confess that you are equipped to reach higher altitudes in the spirit through the wings of faith.',
      'We are equipped with the nature of God through eternal life. Receiving Jesus is the very way we spiritually connect to the nature of God. God’s nature is creative. Genesis 2:7 says God breathed into man the breath of life. This is the ability we now have in Christ, a creative ability.',
      'If man can be formed from dust and made alive, now is your time to come out with new things from your ashes because you are equipped for a new life.',
    ],
    declaration:
      'I am spiritually equipped. I am mentally equipped. I am financially equipped.',
    closingNote:
      'If you agree with God in every area of life, be reassured that He has equipped you to be successful. You are blessed. This message was prepared from an extract of Lavishing Love Church messages. We hope you were blessed by it, and we look forward to connecting with you. Thank you for your generous donation towards the building of God’s house. Remain blessed.',
  },
];

export function estimateReadTime(paragraphs: string[]): string {
  const words = paragraphs
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

export function loadBlogMessages(): BlogMessage[] {
  if (typeof window === 'undefined') return DEFAULT_BLOG_MESSAGES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BLOG_MESSAGES;
    const customPosts = JSON.parse(raw) as BlogMessage[];
    if (!Array.isArray(customPosts)) return DEFAULT_BLOG_MESSAGES;
    const validCustom = customPosts.filter(
      (post) =>
        post &&
        typeof post.id === 'string' &&
        typeof post.title === 'string' &&
        Array.isArray(post.paragraphs) &&
        post.paragraphs.length > 0
    );
    return [...validCustom.map((p) => ({ ...p, isCustom: true })), ...DEFAULT_BLOG_MESSAGES];
  } catch {
    return DEFAULT_BLOG_MESSAGES;
  }
}

export function saveCustomBlogMessages(allMessages: BlogMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    const customOnly = allMessages.filter((msg) => msg.isCustom);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
