/**
 * [INPUT]: EmptyArtKind from PixelFriends, Lucide icons from Icons, nsh primitives
 * [OUTPUT]: Minimalist Apple-style empty-state icon badge replacing pixel cartoon mascots; keeps createReviewBlink API compatible
 * [POS]: Renders restrained monochrome circular icon badges for empty states across views
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import { Animated, AnimatedValue, cleanup, reduceMotion, View } from "nsh";
import { type EmptyArtKind } from "./PixelFriends";
import {
  Activity,
  BookMarked,
  BookOpen,
  Bookmark,
  Clock,
  Compass,
  Feather,
  FileText,
  GraduationCap,
  Headphones,
  Ico,
  Inbox,
  Layers,
  MessageSquare,
  Quote,
  RotateCw,
  Subtitles,
  Tv,
} from "./Icons";

const KIND_ICON: Record<EmptyArtKind, string> = {
  read: BookOpen,
  later: Clock,
  inbox: Inbox,
  bookmarks: Bookmark,
  books: BookMarked,
  weread: BookOpen,
  quotes: Quote,
  vocab: GraduationCap,
  compass: Compass,
  media: Tv,
  listen: Headphones,
  transcript: Subtitles,
  deep: FileText,
  guide: Feather,
  chat: MessageSquare,
  cards: Layers,
  review: RotateCw,
  flash: Activity,
};

export function createReviewBlink() {
  const eyes = new AnimatedValue(0);
  const blink = Animated.keyframes(eyes, {
    keyframes: [0, 1, 0],
    duration: 200,
    iterations: 1,
  });
  let disposed = false;
  cleanup(() => {
    disposed = true;
    blink.stop();
  });
  return {
    eyes,
    play() {
      if (!disposed && !reduceMotion()) void blink.start();
    },
  };
}

export function SipPixelFriend(props: {
  kind: EmptyArtKind;
  compact?: boolean;
  eyes?: AnimatedValue;
}) {
  const side = props.compact ? 44 : 56;
  const iconSize = props.compact ? 20 : 24;
  return (
    <View
      testID={`empty-friend-${props.kind}`}
      class="items-center justify-center rounded-2xl bg-[#F5F5F7] dark:bg-[#2C2C2E] border border-black/[0.06] dark:border-white/[0.08]"
      style={{ width: side, height: side }}
    >
      <Ico
        icon={KIND_ICON[props.kind] ?? Feather}
        size={iconSize}
        strokeWidth={1.6}
        class="text-[#6E6E73] dark:text-[#98989D]"
      />
    </View>
  );
}
