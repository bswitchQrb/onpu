import { ApiError, clearToken } from "../infrastructure/apiClient";
import { fetchMe } from "../infrastructure/authApi";

export interface AuthUser {
  id: number;
  loginId: string;
  nickname: string;
}

/** /me の確認結果。state の更新は呼び出し側でまとめて行う */
export type MeResult =
  | { kind: "ok"; user: AuthUser }
  | { kind: "unavailable" }
  | { kind: "unauthorized" };

/**
 * ログインし直してもらう必要があるステータス。
 * 401 / 403 はトークンが無効、400 はトークンのユーザーが見つからないときに API が返す
 */
const UNAUTHORIZED_STATUSES = [400, 401, 403];

/**
 * ログイン中のユーザーを確かめる。トークンを消すのは、API が無効だと答えたときだけ。
 * 通信の失敗や 5xx では残す（通信エラーの文面はブラウザごとに違うので、文面では判定しない）
 */
export async function loadMe(): Promise<MeResult> {
  try {
    const me = await fetchMe();
    return { kind: "ok", user: { id: me.id, loginId: me.loginId, nickname: me.nickname } };
  } catch (e) {
    if (e instanceof ApiError && UNAUTHORIZED_STATUSES.includes(e.status)) {
      clearToken();
      return { kind: "unauthorized" };
    }
    return { kind: "unavailable" };
  }
}
