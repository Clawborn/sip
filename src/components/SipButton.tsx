/**
 * [INPUT]: SIP_ACCENT 提供品牌橙。depends on nsh primitives (Text, View), Icons (Check, Ico), and SipArt (SipSpinner)
 * [OUTPUT]: exports SipButton enforcing universal 5-state interaction feedback (hover, active press, pointer cursor, 60fps SipSpinner loading lock, and inline done state) with zero layout jitter
 * [POS]: Shared interactive button primitive across Settings, Discover, Reader, and Media panels
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import { SIP_ACCENT } from "../utils/tokens";
import { Text, View } from "nsh";
import { Check, Ico } from "./Icons";
import { SipSpinner } from "./SipArt";

export type SipButtonVariant = "primary" | "secondary" | "accent" | "ghost" | "success";
export type SipButtonSize = "xs" | "sm" | "md";

export interface SipButtonProps {
  label: string | (() => string);
  onPress: () => unknown;
  variant?: SipButtonVariant | (() => SipButtonVariant);
  size?: SipButtonSize;
  icon?: string;
  loading?: () => boolean;
  loadingLabel?: string;
  done?: () => boolean;
  doneLabel?: string;
  disabled?: () => boolean;
  testID?: string;
}

const SIZE_CLASS: Record<SipButtonSize, { box: string; text: string; ico: number }> = {
  xs: { box: "rounded-lg px-2.5 py-1 gap-1.5", text: "text-[11px]", ico: 11 },
  sm: { box: "rounded-lg px-3 py-1.5 gap-1.5", text: "text-[12px]", ico: 12 },
  md: { box: "rounded-xl px-3.5 py-2 gap-1.5", text: "text-[12px]", ico: 13 },
};

function variantClasses(v: SipButtonVariant, inactive: boolean): {
  box: string;
  text: string;
  ico: string;
  spinnerColor: string;
  spinnerTrack: string;
} {
  const interactive = inactive ? "opacity-75" : "active:opacity-70";
  switch (v) {
    case "primary":
      return {
        box: `border border-transparent bg-[#1D1D1F] dark:bg-[#F5F5F7] ${inactive ? "" : "hover:bg-[#333336] dark:hover:bg-[#E5E5EA]"} ${interactive}`,
        text: "font-medium text-white dark:text-[#1D1D1F]",
        ico: "text-white dark:text-[#1D1D1F]",
        spinnerColor: "#FFFFFF",
        spinnerTrack: "rgba(255,255,255,0.28)",
      };
    case "accent":
      return {
        box: `border border-[#007AFF]/20 bg-[#007AFF]/10 dark:bg-[#0A84FF]/15 ${inactive ? "" : "hover:bg-[#007AFF]/16"} ${interactive}`,
        text: "font-medium text-[#0066CC] dark:text-[#409CFF]",
        ico: SIP_ACCENT.icon,
        spinnerColor: SIP_ACCENT.mark,
        spinnerTrack: "rgba(0,122,255,0.2)",
      };
    case "success":
      return {
        box: `border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 ${interactive}`,
        text: "font-medium text-emerald-700 dark:text-emerald-300",
        ico: "text-emerald-600 dark:text-emerald-400",
        spinnerColor: "#059669",
        spinnerTrack: "rgba(5,150,105,0.2)",
      };
    case "ghost":
      return {
        box: `border border-transparent ${inactive ? "" : "hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"} ${interactive}`,
        text: "font-medium text-[#424245] dark:text-[#D1D1D6]",
        ico: "text-[#6E6E73] dark:text-[#98989D]",
        spinnerColor: "#6E6E73",
        spinnerTrack: "rgba(110,110,115,0.2)",
      };
    case "secondary":
    default:
      return {
        box: `border border-black/[0.08] dark:border-white/[0.10] bg-white dark:bg-[#242426] ${inactive ? "" : "hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E]"} ${interactive}`,
        text: "font-medium text-[#1D1D1F] dark:text-[#E5E5EA]",
        ico: "text-[#6E6E73] dark:text-[#98989D]",
        spinnerColor: "#6E6E73",
        spinnerTrack: "rgba(110,110,115,0.22)",
      };
  }
}

export function SipButton(props: SipButtonProps) {
  const sz = SIZE_CLASS[props.size ?? "sm"];
  const isLoading = () => Boolean(props.loading?.());
  const isDone = () => !isLoading() && Boolean(props.done?.());
  const isDisabled = () => isLoading() || Boolean(props.disabled?.());
  const resolvedVariant = (): SipButtonVariant => {
    if (isDone()) return "success";
    return typeof props.variant === "function" ? props.variant() : (props.variant ?? "secondary");
  };
  const resolvedLabel = () => {
    if (isLoading() && props.loadingLabel) return props.loadingLabel;
    if (isDone() && props.doneLabel) return props.doneLabel;
    return typeof props.label === "function" ? props.label() : props.label;
  };
  const styleSet = () => variantClasses(resolvedVariant(), isDisabled());

  return (
    <View
      testID={props.testID}
      role="button"
      onPress={() => {
        if (isDisabled()) return;
        void props.onPress();
      }}
      class={`flex-row items-center justify-center ${sz.box} ${styleSet().box}`}
      style={{
        flexShrink: 0,
        cursor: isDisabled() ? "not-allowed" : "pointer",
      }}
    >
      <If
        when={isLoading()}
        else={
          <If
            when={isDone()}
            else={
              <If when={Boolean(props.icon)}>
                <Ico icon={props.icon!} size={sz.ico} class={styleSet().ico} />
              </If>
            }
          >
            <Ico icon={Check} size={sz.ico} class={styleSet().ico} />
          </If>
        }
      >
        <SipSpinner
          size={sz.ico + 1}
          color={styleSet().spinnerColor}
          trackColor={styleSet().spinnerTrack}
        />
      </If>
      <Text class={`${sz.text} ${styleSet().text}`}>{resolvedLabel()}</Text>
    </View>
  );
}
