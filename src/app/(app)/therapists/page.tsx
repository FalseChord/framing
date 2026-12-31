"use client";

import { useEffect, useRef, useState } from "react";

interface TherapistItem {
  id: string;
  name: string;
  isActive: boolean;
  isIntern: boolean;
  email: string | null;
  note: string | null;
}

export default function TherapistsPage() {
  const [therapists, setTherapists] = useState<TherapistItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isIntern, setIsIntern] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function load() {
    const res = await fetch("/api/therapists?includeInactive=true");
    setTherapists(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(t: TherapistItem) {
    setEditingId(t.id);
    setName(t.name);
    setEmail(t.email ?? "");
    setNote(t.note ?? "");
    setIsActive(t.isActive);
    setIsIntern(t.isIntern);
    // The form sits below the whole list (~2 screens down with 20+ therapists),
    // so without this, clicking 編輯 looked like it did nothing.
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      formRef.current?.querySelector("input")?.focus({ preventScroll: true });
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setEmail("");
    setNote("");
    setIsActive(true);
    setIsIntern(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const url = editingId ? `/api/therapists/${editingId}` : "/api/therapists";
    const method = editingId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, note, isActive, isIntern }),
    });
    setEditingId(null);
    setName("");
    setEmail("");
    setNote("");
    setIsActive(true);
    setIsIntern(false);
    await load();
  }

  return (
    <main>
      <h1>心理師名單管理</h1>
      <ul className="list">
        {therapists.map((t) => (
          <li key={t.id}>
            <span>
              {t.name}
              {t.isIntern && "（實習）"}
              {!t.isActive && "（已停用）"}
              {t.email && ` · ${t.email}`}
              {t.note && ` · ${t.note}`}
            </span>
            <button type="button" className="button button-secondary" onClick={() => startEdit(t)}>
              編輯
            </button>
          </li>
        ))}
      </ul>
      <form ref={formRef} onSubmit={handleSubmit}>
        <h2>{editingId ? "編輯心理師" : "新增心理師"}</h2>
        <label>
          姓名
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Email（選填）
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          備註（選填）
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <label>
          <input
            type="checkbox"
            checked={isIntern}
            onChange={(e) => setIsIntern(e.target.checked)}
            style={{ display: "inline-block", width: "auto", marginRight: "8px" }}
          />
          實習心理師（實習諮詢的信件只能選實習心理師）
        </label>
        {editingId && (
          <label>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              style={{ display: "inline-block", width: "auto", marginRight: "8px" }}
            />
            啟用中（取消勾選可停用，不會出現在產信下拉選單）
          </label>
        )}
        <button type="submit" className="button button-primary">
          {editingId ? "儲存修改" : "新增心理師"}
        </button>
        {editingId && (
          <button type="button" className="button button-secondary" onClick={cancelEdit}>
            取消編輯
          </button>
        )}
      </form>
    </main>
  );
}
