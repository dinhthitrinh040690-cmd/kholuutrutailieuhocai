/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { LogIn, LogOut, Link2, Cloud, Database, ShieldAlert, UserCheck, Eye, Shield, Sparkles } from "lucide-react";
import { UserProfile } from "../types";
import { loginWithGoogle, loginWithMockEmail, logoutUser, checkIsFirebaseActive } from "../lib/firebase";

interface NavbarProps {
  user: UserProfile | null;
  onUserChange: (user: UserProfile | null) => void;
  onShowAlert: (msg: string, type: "success" | "warning" | "error") => void;
  role: "admin" | "viewer";
  onRoleChange: (role: "admin" | "viewer") => void;
}

export default function Navbar({ user, onUserChange, onShowAlert, role, onRoleChange }: NavbarProps) {
  const [showMockLoginModal, setShowMockLoginModal] = useState(false);
  const [mockEmail, setMockEmail] = useState("dinhthitrinh040690@gmail.com");
  const [mockName, setMockName] = useState("Cô Trịnh");
  const [loading, setLoading] = useState(false);

  const isFirebase = checkIsFirebaseActive();

  const handleLogin = async () => {
    setLoading(true);
    try {
      if (isFirebase) {
        const profile = await loginWithGoogle();
        onUserChange(profile);
        onShowAlert(`Chào mừng ${profile.displayName || "bạn"} đã đăng nhập thành công!`, "success");
      } else {
        // For LocalStorage trial, open a modal to choose email or login instantly
        setShowMockLoginModal(true);
      }
    } catch (err) {
      console.error(err);
      onShowAlert("Đăng nhập thất bại. Vui lòng thử lại!", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleMockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!mockEmail.trim() || !mockEmail.includes("@")) {
      onShowAlert("Vui lòng nhập email hợp lệ!", "warning");
      return;
    }
    try {
      const profile = await loginWithMockEmail(mockEmail, mockName);
      onUserChange(profile);
      setShowMockLoginModal(false);
      onShowAlert(`[Chạy thử] Đăng nhập giả lập thành công với email: ${profile.email}`, "success");
    } catch {
      onShowAlert("Không thể đăng nhập giả lập!", "error");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      onUserChange(null);
      onShowAlert("Đã đăng xuất tài khoản!", "success");
    } catch {
      onShowAlert("Lỗi khi đăng xuất!", "error");
    }
  };

  return (
    <header className="bg-gradient-to-r from-blue-950 via-indigo-950 to-blue-950 text-white border-b border-blue-800/60 sticky top-0 z-40 backdrop-blur-md bg-opacity-95 shadow-lg shadow-blue-950/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center py-3 md:h-20 space-y-3 md:space-y-0">
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 flex-shrink-0">
              <Sparkles className="w-6 h-6 animate-pulse text-white" />
            </div>
            <div>
              <span className="text-base md:text-lg font-extrabold bg-gradient-to-r from-cyan-400 via-blue-300 to-white bg-clip-text text-transparent block tracking-wide">
                Kho tài liệu học AI thầy Thanh
              </span>
              <p className="text-[11px] text-cyan-200 font-bold tracking-wider flex items-center gap-1">
                <span>Tác giả:</span>
                <span className="bg-cyan-500/25 text-white px-2 py-0.5 rounded-md border border-cyan-400/30 text-xs shadow-xs">
                  Đinh Thị Trinh
                </span>
              </p>
            </div>
          </div>

          {/* Role Selection Switcher */}
          <div className="flex items-center space-x-1 bg-blue-950/80 p-1.5 rounded-xl border border-blue-800/60 shadow-inner justify-center md:justify-start">
            <span className="text-[10px] text-blue-300 uppercase tracking-wider font-bold px-2 hidden sm:inline">Chế độ:</span>
            <button
              onClick={() => {
                onRoleChange("viewer");
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                role === "viewer"
                  ? "bg-cyan-500 text-white shadow-md shadow-cyan-500/20"
                  : "text-blue-200 hover:bg-blue-900/40 hover:text-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Người xem</span>
            </button>
            <button
              onClick={() => {
                onRoleChange("admin");
              }}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                role === "admin"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-blue-200 hover:bg-blue-900/40 hover:text-white"
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Quản trị</span>
            </button>
          </div>

          {/* Database state badge & Auth */}
          <div className="flex items-center justify-between md:justify-end space-x-4">
            {/* Database state badge */}
            <div className="hidden lg:flex items-center space-x-2 bg-blue-950/30 px-3 py-1.5 rounded-xl border border-blue-900/50">
              <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider">Lưu trữ:</span>
              {isFirebase ? (
                <span className="inline-flex items-center text-[11px] font-bold text-emerald-400">
                  <Cloud className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  Firebase Cloud (Live)
                </span>
              ) : (
                <span className="inline-flex items-center text-[11px] font-bold text-amber-400">
                  <Database className="w-3.5 h-3.5 mr-1 text-amber-400" />
                  LocalStorage
                </span>
              )}
            </div>

            {/* User profile / Login Action */}
            <div className="flex items-center space-x-3 ml-auto md:ml-0">
              {user ? (
                <div className="flex items-center space-x-2.5">
                  {/* User Info (Desktop) */}
                  <div className="hidden sm:block text-right">
                    <p className="text-xs font-bold text-white">{user.displayName || "Người dùng"}</p>
                    <p className="text-[10px] text-blue-300 truncate max-w-[140px]">{user.email}</p>
                  </div>

                  {/* Avatar */}
                  <img
                    src={user.photoURL || "https://api.dicebear.com/7.x/adventurer/svg?seed=default"}
                    alt={user.displayName || "User avatar"}
                    className="w-9 h-9 rounded-full border border-cyan-400 bg-blue-950 object-cover shadow-sm"
                    referrerPolicy="no-referrer"
                  />

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-blue-300 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                role === "admin" && (
                  <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="inline-flex items-center px-3.5 py-1.5 text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 rounded-xl transition-all shadow-md shadow-cyan-700/20 disabled:opacity-50 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 mr-1.5" />
                    {isFirebase ? "Đăng nhập" : "Dùng thử"}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Database state badge (Mobile banner) */}
      <div className="flex lg:hidden items-center justify-center bg-blue-950/60 py-1 border-t border-blue-900/40 space-x-2 text-[10px]">
        <span className="text-blue-300 font-bold uppercase tracking-wider">Cơ sở dữ liệu:</span>
        {isFirebase ? (
          <span className="inline-flex items-center font-bold text-emerald-400">
            <Cloud className="w-3 h-3 mr-0.5" />
            Firebase
          </span>
        ) : (
          <span className="inline-flex items-center font-bold text-amber-400">
            <Database className="w-3 h-3 mr-0.5" />
            LocalStorage Trial
          </span>
        )}
      </div>

      {/* Mock Login Modal for LocalStorage mode */}
      {showMockLoginModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-100">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Chế độ Thử nghiệm Local</h3>
                <p className="text-xs text-slate-400">Ứng dụng chưa cấu hình Firebase. Bạn có thể tự do giả lập!</p>
              </div>
            </div>

            <form onSubmit={handleMockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Họ và tên hiển thị
                </label>
                <input
                  type="text"
                  value={mockName}
                  onChange={(e) => setMockName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ví dụ: Cô Trịnh"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Tài khoản Gmail thử nghiệm
                </label>
                <input
                  type="email"
                  value={mockEmail}
                  onChange={(e) => setMockEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Ví dụ: dinhthitrinh040690@gmail.com"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Mẹo: Nhập đúng Gmail của bạn để kiểm thử phân quyền các liên kết do chính bạn tạo.
                </p>
              </div>

              <div className="pt-2 flex flex-col space-y-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-indigo-100 flex items-center justify-center"
                >
                  <UserCheck className="w-4 h-4 mr-2" />
                  Bắt đầu giả lập Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => setShowMockLoginModal(false)}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold rounded-xl text-xs transition-all"
                >
                  Hủy bỏ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
