/**
 * [INPUT]: Popup 在根层显示菜单。SIP_ACCENT 提供品牌橙。depends on nsh primitives (computed, signal, Scroll, Text, View), appStore (activeChatProviderId, activeChatModel, localAgents, unifiedSettings, switchChatModel, openSettingsPage), Icons
 * [OUTPUT]: exports ChatModelPicker SubCast-style inline model & local-agent switcher for AI Q&A composers
 * [POS]: Embedded directly inside both Video/Podcast AI Q&A (MediaCompanionPanel) and Article AI Dialogue (ArticleReader)
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import { Popup, popupAnchor } from "./Popup";
import { SIP_ACCENT } from "../utils/tokens";
import { computed, effect, Scroll, signal, Text, View } from "nsh";
import {
  activeChatModel,
  activeChatProviderId,
  agentsScanning,
  escapeDismissTick,
  localAgents,
  notify,
  openSettingsPage,
  scanLocalAgents,
  switchChatModel,
  unifiedSettings,
} from "../store/appStore";
import {
  Check,
  ChevronsUpDown,
  Cpu,
  Ico,
  RefreshCw,
  Settings,
  Terminal,
} from "./Icons";

function shortModelName(m: string): string {
  const parts = m.split("/");
  return parts[parts.length - 1] || m;
}

export function ChatModelPicker() {
  const openAnchor = popupAnchor();
  const open = signal(false);
  let lastEscTick = escapeDismissTick();

  effect(() => {
    const t = escapeDismissTick();
    if (t !== lastEscTick) {
      lastEscTick = t;
      open.set(false);
    }
  });

  const currentLabel = computed(() => {
    const pid = activeChatProviderId() || "deepseek";
    const mdl = activeChatModel();
    if (pid.startsWith("cli-")) {
      const ag = localAgents().find((a) => a.id === pid);
      const name = ag?.name || pid.replace(/^cli-/, "");
      return mdl ? `${name} · ${shortModelName(mdl)}` : `${name}（本地 Agent）`;
    }
    const prov = unifiedSettings()?.providers.find((p) => p.id === pid);
    const name = prov?.name || pid;
    const finalModel = mdl || prov?.model || "";
    return finalModel ? `${name} · ${shortModelName(finalModel)}` : name;
  });

  const isLocalAgent = computed(() => activeChatProviderId().startsWith("cli-"));

  const readyProviders = computed(() => {
    const all = unifiedSettings()?.providers ?? [];
    const cur = activeChatProviderId();
    // Show providers that have a key, need no key (Ollama/LM Studio/Magpie/B站免费), or are currently active
    return all.filter((p) => p.hasKey || !p.needsKey || p.id === cur);
  });

  async function pick(providerId: string, model: string, label: string) {
    open.set(false);
    await switchChatModel(providerId, model);
    notify(`已切换 AI 模型为：${label}`);
  }

  return (
    <View class="relative">
      {/* Compact Trigger Pill inside Chat Composer Bar */}
      <View ref={openAnchor.ref}
        onPress={() => {
          open.update((v) => !v);
          if (localAgents().length === 0) void scanLocalAgents(true);
        }}
        role="button"
        class="flex-row items-center gap-1.5 rounded-lg border border-[#E5E5EA] dark:border-[#38383A] bg-[#F5F5F7] dark:bg-[#1A1917] px-2.5 py-1 active:bg-[#E8E8ED] dark:active:bg-[#2C2C2E]"
      >
        <Ico
          icon={isLocalAgent() ? Terminal : Cpu}
          size={12}
          class={SIP_ACCENT.text}
        />
        <Text class="line-clamp-1 text-[11px] font-medium text-[#3A3A3C] dark:text-[#D1D1D6] max-w-[168px]">
          {currentLabel()}
        </Text>
        <Ico icon={ChevronsUpDown} size={11} class="text-[#8E8E93]" />
      </View>

      {/* Upward Floating Picker Popover */}
      <If when={open()}>
        <Popup anchor={openAnchor} close={()=>open.set(false)} above>
          <View
            class="rounded-xl border border-[#E5E5EA] dark:border-[#38383A] bg-white dark:bg-[#1C1C1E] overflow-hidden flex-col"
            style={{ width: 288, maxHeight: 340 }}
          >
            <View class="flex-row items-center justify-between px-3 py-2 border-b border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#141416]">
              <Text class="text-[11px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">
                随时切换模型 / 本地 Agent
              </Text>
              <View
                onPress={() => void scanLocalAgents(false)}
                role="button"
                class="flex-row items-center gap-1 px-1.5 py-0.5 rounded hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E]"
              >
                <Ico icon={RefreshCw} size={10} class="text-[#8E8E93]" />
                <Text class="text-[10px] text-[#8E8E93]">
                  {agentsScanning() ? "扫描中…" : "扫描本机"}
                </Text>
              </View>
            </View>

            <Scroll class="flex-1" contentClass="p-2 gap-2.5">
              {/* Section 1: Local CLI Coding Agents (Zero API Key!) */}
              <View class="gap-1">
                <Text class="px-2 text-[10px] font-semibold text-[#8E8E93]">
                  本机 AI Agent（复用订阅，免 API Key）
                </Text>
                <If
                  when={localAgents().length > 0}
                  else={
                    <Text class="px-2 py-1 text-[11px] text-[#AEAEB2]">
                      {agentsScanning()
                        ? "正在检测 Claude Code / Codex / Gemini…"
                        : "暂未检测到本机 CLI Agent"}
                    </Text>
                  }
                >
                  <Each of={localAgents()}>
                    {(ag) => {
                      const selected = () => activeChatProviderId() === ag().id;
                      return (
                        <View
                          onPress={() => void pick(ag().id, "", ag().name)}
                          role="button"
                          class={
                            selected()
                              ? "flex-row items-center justify-between rounded-lg bg-[#F2F2F7] dark:bg-[#1C2A3A] px-2.5 py-1.5"
                              : "flex-row items-center justify-between rounded-lg px-2.5 py-1.5 active:bg-[#EFEFF4] dark:active:bg-[#2C2C2E]"
                          }
                        >
                          <View class="flex-row items-center gap-2 flex-1 overflow-hidden">
                            <Ico
                              icon={Terminal}
                              size={12}
                              class={selected() ? SIP_ACCENT.text : "text-[#6E6E73]"}
                            />
                            <View class="flex-1 overflow-hidden">
                              <Text class="line-clamp-1 text-[12px] font-medium text-[#1C1C1E] dark:text-[#F5F5F7]">
                                {ag().name}
                              </Text>
                              <Text class="line-clamp-1 text-[10px] text-[#8E8E93]">
                                {ag().login === "needsLogin" ? "需先在终端登录" : ag().version || "已就绪"}
                              </Text>
                            </View>
                          </View>
                          <If when={selected()}>
                            <Ico icon={Check} size={12} class={SIP_ACCENT.icon} />
                          </If>
                        </View>
                      );
                    }}
                  </Each>
                </If>
              </View>

              {/* Section 2: Cloud & Local API Models */}
              <View class="gap-1">
                <Text class="px-2 text-[10px] font-semibold text-[#8E8E93]">
                  云端与本机 API 模型
                </Text>
                <Each of={readyProviders()}>
                  {(p) => {
                    const models = () => {
                      const combined = [p().model, ...p().models]
                        .map((x) => (x || "").trim())
                        .filter(Boolean);
                      const unique = Array.from(new Set(combined));
                      return unique.length > 0 ? unique : [""];
                    };
                    return (
                      <View class="gap-0.5">
                        <Each of={models()}>
                          {(m) => {
                            const selected = () =>
                              activeChatProviderId() === p().id &&
                              (activeChatModel() === m() || (!activeChatModel() && m() === p().model));
                            return (
                              <View
                                onPress={() =>
                                  void pick(
                                    p().id,
                                    m(),
                                    m() ? `${p().name} · ${shortModelName(m())}` : p().name
                                  )
                                }
                                role="button"
                                class={
                                  selected()
                                    ? "flex-row items-center justify-between rounded-lg bg-[#F2F2F7] dark:bg-[#1C2A3A] px-2.5 py-1.5"
                                    : "flex-row items-center justify-between rounded-lg px-2.5 py-1.5 active:bg-[#EFEFF4] dark:active:bg-[#2C2C2E]"
                                }
                              >
                                <View class="flex-1 overflow-hidden">
                                  <Text class="line-clamp-1 text-[12px] text-[#1C1C1E] dark:text-[#F5F5F7]">
                                    {p().name}
                                    {m() ? ` · ${shortModelName(m())}` : ""}
                                  </Text>
                                </View>
                                <If when={selected()}>
                                  <Ico icon={Check} size={12} class={SIP_ACCENT.icon} />
                                </If>
                              </View>
                            );
                          }}
                        </Each>
                      </View>
                    );
                  }}
                </Each>
              </View>
            </Scroll>

            {/* Footer Shortcut to Full Settings > AI Models */}
            <View
              onPress={() => {
                open.set(false);
                openSettingsPage("ai");
              }}
              role="button"
              class="flex-row items-center justify-between px-3 py-2 border-t border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#141416] active:bg-[#E8E8ED]"
            >
              <View class="flex-row items-center gap-1.5">
                <Ico icon={Settings} size={12} class="text-[#6E6E73]" />
                <Text class="text-[11px] font-medium text-[#3A3A3C] dark:text-[#D1D1D6]">
                  配置更多模型、API Key 与 Agent…
                </Text>
              </View>
              <Text class="text-[11px] text-[#0066CC] dark:text-[#409CFF]">前往</Text>
            </View>
          </View>
        </Popup>
      </If>
    </View>
  );
}
