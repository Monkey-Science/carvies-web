/* tslint:disable */
/* eslint-disable */

export class CarviesWeb {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    command(cmd: number, now_secs: number): void;
    static create(canvas: HTMLCanvasElement, width: number, height: number, scale: number, hare_png: Uint8Array | number[]): Promise<CarviesWeb>;
    current_level(): number;
    static level_count(): number;
    level_id(): string;
    load_level(index: number, now_secs: number): void;
    pointer(id: number, phase: number, x: number, y: number, now_secs: number): void;
    render_frame(now_secs: number): WebFrameState;
    resize(width: number, height: number, scale: number): void;
    sync_meal(seat: number, delay: number, chewing_end: number, now_secs: number): void;
}

export class WebFrameState {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    board_h: number;
    board_w: number;
    board_x: number;
    board_y: number;
    can_show_move: boolean;
    cut_active: boolean;
    has_cut: boolean;
    hint_status: number;
    loss_percent: number;
    max_loss_percent: number;
    needs_redraw: boolean;
    piece_count: number;
    portion_p0: number;
    portion_p1: number;
    portion_p2: number;
    portion_p3: number;
    result_ready: boolean;
    score: number;
    showing_move: boolean;
    sound_events: number;
    stars: number;
    target_parts: number;
    task_status: number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_carviesweb_free: (a: number, b: number) => void;
    readonly __wbg_get_webframestate_board_h: (a: number) => number;
    readonly __wbg_get_webframestate_board_w: (a: number) => number;
    readonly __wbg_get_webframestate_board_x: (a: number) => number;
    readonly __wbg_get_webframestate_board_y: (a: number) => number;
    readonly __wbg_get_webframestate_can_show_move: (a: number) => number;
    readonly __wbg_get_webframestate_cut_active: (a: number) => number;
    readonly __wbg_get_webframestate_has_cut: (a: number) => number;
    readonly __wbg_get_webframestate_hint_status: (a: number) => number;
    readonly __wbg_get_webframestate_loss_percent: (a: number) => number;
    readonly __wbg_get_webframestate_max_loss_percent: (a: number) => number;
    readonly __wbg_get_webframestate_needs_redraw: (a: number) => number;
    readonly __wbg_get_webframestate_piece_count: (a: number) => number;
    readonly __wbg_get_webframestate_portion_p0: (a: number) => number;
    readonly __wbg_get_webframestate_portion_p1: (a: number) => number;
    readonly __wbg_get_webframestate_portion_p2: (a: number) => number;
    readonly __wbg_get_webframestate_portion_p3: (a: number) => number;
    readonly __wbg_get_webframestate_result_ready: (a: number) => number;
    readonly __wbg_get_webframestate_score: (a: number) => number;
    readonly __wbg_get_webframestate_showing_move: (a: number) => number;
    readonly __wbg_get_webframestate_sound_events: (a: number) => number;
    readonly __wbg_get_webframestate_stars: (a: number) => number;
    readonly __wbg_get_webframestate_target_parts: (a: number) => number;
    readonly __wbg_get_webframestate_task_status: (a: number) => number;
    readonly __wbg_set_webframestate_board_h: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_board_w: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_board_x: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_board_y: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_can_show_move: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_cut_active: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_has_cut: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_hint_status: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_loss_percent: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_max_loss_percent: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_needs_redraw: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_piece_count: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_portion_p0: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_portion_p1: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_portion_p2: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_portion_p3: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_result_ready: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_score: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_showing_move: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_sound_events: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_stars: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_target_parts: (a: number, b: number) => void;
    readonly __wbg_set_webframestate_task_status: (a: number, b: number) => void;
    readonly __wbg_webframestate_free: (a: number, b: number) => void;
    readonly carviesweb_command: (a: number, b: number, c: number) => void;
    readonly carviesweb_create: (a: any, b: number, c: number, d: number, e: number, f: number) => any;
    readonly carviesweb_current_level: (a: number) => number;
    readonly carviesweb_level_count: () => number;
    readonly carviesweb_level_id: (a: number) => [number, number];
    readonly carviesweb_load_level: (a: number, b: number, c: number) => [number, number];
    readonly carviesweb_pointer: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly carviesweb_render_frame: (a: number, b: number) => number;
    readonly carviesweb_resize: (a: number, b: number, c: number, d: number) => void;
    readonly carviesweb_sync_meal: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly wasm_bindgen_1d4f3a4267195305___convert__closures_____invoke___js_sys_55bda8284bb45155___Function_fn_wasm_bindgen_1d4f3a4267195305___JsValue_____wasm_bindgen_1d4f3a4267195305___sys__Undefined___js_sys_55bda8284bb45155___Function_fn_wasm_bindgen_1d4f3a4267195305___JsValue_____wasm_bindgen_1d4f3a4267195305___sys__Undefined_______true_: (a: number, b: number, c: any, d: any) => void;
    readonly wasm_bindgen_1d4f3a4267195305___convert__closures_____invoke___wasm_bindgen_1d4f3a4267195305___JsValue__core_6a51abefd5362b2___result__Result_____wasm_bindgen_1d4f3a4267195305___JsError___true_: (a: number, b: number, c: any) => [number, number];
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
