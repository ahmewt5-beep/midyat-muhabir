"use client";

import { useState } from "react";
import { Shield, KeyRound, UserPlus, Trash2 } from "lucide-react";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface UsersManagementTabProps {
  isAdmin: boolean;
  currentUserId?: string;
  users: AdminUserRow[];
  onCreateUser: (payload: {
    name: string;
    email: string;
    password: string;
    role: string;
  }) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onDeleteUser: (id: string) => void;
}

export default function UsersManagementTab({
  isAdmin,
  currentUserId,
  users,
  onCreateUser,
  onChangePassword,
  onDeleteUser,
}: UsersManagementTabProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("EDITOR");
  const [creating, setCreating] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPw, setUpdatingPw] = useState(false);

  const inputClass =
    "w-full px-3 py-2 text-xs bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white";

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await onCreateUser({ name, email, password, role });
      setName("");
      setEmail("");
      setPassword("");
      setRole("EDITOR");
    } finally {
      setCreating(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPw(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
    } finally {
      setUpdatingPw(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* SOL: KENDİ ŞİFRENİ DEĞİŞTİR + (ADMİN İSE) YENİ HESAP EKLE */}
      <div className="lg:col-span-6 space-y-6">
        <form
          onSubmit={handlePasswordSubmit}
          className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
        >
          <div className="flex items-center space-x-2 pb-3 border-b border-neutral-200 dark:border-neutral-800">
            <KeyRound className="h-4 w-4 text-black dark:text-white" />
            <h2 className="text-sm font-black uppercase tracking-widest">ŞİFREMİ GÜNCELLE</h2>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
              Mevcut Şifreniz *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
              Yeni Şifre (En az 8 karakter) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            disabled={updatingPw}
            className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50"
          >
            {updatingPw ? "Güncelleniyor..." : "Şifreyi Değiştir"}
          </button>
        </form>

        {isAdmin && (
          <form
            onSubmit={handleCreate}
            className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4"
          >
            <div className="flex items-center space-x-2 pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <UserPlus className="h-4 w-4 text-black dark:text-white" />
              <h2 className="text-sm font-black uppercase tracking-widest">
                YENİ EDİTÖR / YÖNETİCİ HESABI EKLE
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Ad Soyad *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                  Rol
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`${inputClass} font-bold`}
                >
                  <option value="EDITOR">EDITOR (Haber &amp; İçerik)</option>
                  <option value="ADMIN">ADMIN (Tam Yetki)</option>
                  <option value="COLUMNIST">COLUMNIST (Köşe Yazarı)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                E-Posta *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-500 mb-1">
                Geçici Şifre (En az 8 karakter) *
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 bg-black dark:bg-white text-white dark:text-black text-xs font-black uppercase tracking-widest cursor-pointer disabled:opacity-50"
            >
              {creating ? "Oluşturuluyor..." : "Hesabı Oluştur"}
            </button>
          </form>
        )}
      </div>

      {/* SAĞ: KAYITLI YAZI İŞLERİ KADROSU */}
      <div className="lg:col-span-6 bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6">
        <div className="flex items-center space-x-2 pb-3 mb-4 border-b border-neutral-200 dark:border-neutral-800">
          <Shield className="h-4 w-4 text-black dark:text-white" />
          <h2 className="text-sm font-black uppercase tracking-widest">
            YAZI İŞLERİ HESAPLARI ({users.length})
          </h2>
        </div>

        {!isAdmin ? (
          <p className="text-xs text-neutral-500">
            Tüm kullanıcı listesini yalnızca Baş Yönetici (ADMIN) görebilir. Sol taraftan kendi
            şifrenizi güncelleyebilirsiniz.
          </p>
        ) : users.length === 0 ? (
          <p className="text-xs text-neutral-500">Kayıtlı kullanıcı bulunamadı.</p>
        ) : (
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {users.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-black text-black dark:text-white truncate">
                      {u.name}
                    </span>
                    <span className="px-1.5 py-0.5 bg-black dark:bg-white text-white dark:text-black text-[9px] font-black uppercase">
                      {u.role}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 truncate">{u.email}</p>
                </div>

                {u.id !== currentUserId && (
                  <button
                    type="button"
                    onClick={() => onDeleteUser(u.id)}
                    className="p-1.5 text-neutral-400 hover:text-black dark:hover:text-white cursor-pointer"
                    title="Hesabı Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
