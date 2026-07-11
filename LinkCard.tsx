/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  getDoc,
  doc, 
  setDoc, 
  deleteDoc, 
  updateDoc,
  query, 
  where, 
  serverTimestamp, 
  Timestamp
} from "firebase/firestore";
import { Link, UserProfile } from "../types";

// Check if Firebase configs exist in Vite env variables
const env = (import.meta as any).env || {};
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyCNBRulndjhPjTazlxGF5XjBH6XPgGU7cQ",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "kholuutrutailieuhocaithaythanh.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "kholuutrutailieuhocaithaythanh",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "kholuutrutailieuhocaithaythanh.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "754292056611",
  appId: env.VITE_FIREBASE_APP_ID || "1:754292056611:web:b9f075924149d0019b8796",
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || "G-8LVFWPNEN4",
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.authDomain
);

let app: any;
let db: any;
let auth: any;
const googleProvider = new GoogleAuthProvider();

if (isFirebaseConfigured) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
    } else {
      app = getApps()[0];
    }
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error("Lỗi khi khởi tạo Firebase:", error);
  }
}

// === FIRESTORE ERROR HANDLING AS REQUESTED ===
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  };
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
    },
    operationType,
    path
  };
  console.error('Firestore Error details: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// === LOCAL STORAGE DEFAULT MOCK DATA ===
const DEFAULT_MOCK_LINKS: Link[] = [
  {
    id: "mock-1",
    title: "NotebookLM - Sổ tay AI của Google",
    url: "https://notebooklm.google.com/",
    description: "Công cụ tuyệt vời giúp nghiên cứu tài liệu, ghi chú thông minh và tạo podcast hội thoại tự động dựa trên tài liệu tải lên.",
    category: "Công cụ AI",
    notes: "Rất hữu ích cho giáo viên soạn bài giảng hoặc tóm tắt tài liệu khoa học dài tập.",
    pinned: true,
    isPublic: true,
    createdAt: new Date("2026-07-01T08:00:00Z").toISOString(),
    updatedAt: new Date("2026-07-01T08:00:00Z").toISOString(),
    creatorEmail: "dinhthitrinh040690@gmail.com",
    creatorId: "mock-user-123"
  },
  {
    id: "mock-2",
    title: "Google Drive - Lưu trữ tài liệu dạy học",
    url: "https://drive.google.com/",
    description: "Kho lưu trữ tài liệu chung cho tổ bộ môn, bao gồm giáo án, đề kiểm tra và các video bài giảng mẫu học kỳ II.",
    category: "Google Workspace",
    notes: "Nên phân quyền chỉ xem cho học sinh, quyền chỉnh sửa cho giáo viên trong tổ bộ môn.",
    pinned: true,
    isPublic: true,
    createdAt: new Date("2026-07-02T09:00:00Z").toISOString(),
    updatedAt: new Date("2026-07-02T09:00:00Z").toISOString(),
    creatorEmail: "dinhthitrinh040690@gmail.com",
    creatorId: "mock-user-123"
  },
  {
    id: "mock-3",
    title: "Canva - Thiết kế bài thuyết trình đẹp mắt",
    url: "https://www.canva.com/",
    description: "Công cụ thiết kế bài thuyết trình, poster, sơ đồ tư duy cực kỳ trực quan và kho mẫu đa dạng dành cho giáo dục.",
    category: "Thiết kế & Sáng tạo",
    notes: "Đăng ký bằng email edu.vn để được dùng bản Education miễn phí trọn đời.",
    pinned: false,
    isPublic: true,
    createdAt: new Date("2026-07-03T10:30:00Z").toISOString(),
    updatedAt: new Date("2026-07-03T10:30:00Z").toISOString(),
    creatorEmail: "dinhthitrinh040690@gmail.com",
    creatorId: "mock-user-123"
  },
  {
    id: "mock-4",
    title: "Kahoot! - Tạo trò chơi câu hỏi trắc nghiệm",
    url: "https://kahoot.com/",
    description: "Nền tảng học tập dựa trên trò chơi, giúp tăng cường tương tác, ôn tập kiến thức cuối bài hiệu quả và vui nhộn.",
    category: "Trò chơi học tập",
    notes: "Tài liệu hướng dẫn dùng nằm trong Google Drive mục Trò chơi học tập.",
    pinned: false,
    isPublic: true,
    createdAt: new Date("2026-07-04T14:15:00Z").toISOString(),
    updatedAt: new Date("2026-07-04T14:15:00Z").toISOString(),
    creatorEmail: "dinhthitrinh040690@gmail.com",
    creatorId: "mock-user-123"
  },
  {
    id: "mock-5",
    title: "Ý tưởng giáo án số - Kế hoạch cá nhân",
    url: "https://docs.google.com/document/d/1234567890",
    description: "Kế hoạch bài giảng chi tiết và ý tưởng tổ chức hoạt động ngoài giờ lên lớp học kỳ tới.",
    category: "Tài liệu học tập",
    notes: "Liên kết này đặt ở chế độ RIÊNG TƯ, chỉ giáo viên đăng nhập mới nhìn thấy.",
    pinned: false,
    isPublic: false,
    createdAt: new Date("2026-07-05T16:00:00Z").toISOString(),
    updatedAt: new Date("2026-07-05T16:00:00Z").toISOString(),
    creatorEmail: "dinhthitrinh040690@gmail.com",
    creatorId: "mock-user-123"
  }
];

// Initialize LocalStorage links if empty
if (!localStorage.getItem("linkhub_links")) {
  localStorage.setItem("linkhub_links", JSON.stringify(DEFAULT_MOCK_LINKS));
}

// === EXPORT ENGINE DETAILS ===
export const getStorageMode = () => {
  return isFirebaseConfigured ? "Firebase Cloud" : "LocalStorage (Chạy thử)";
};

export const checkIsFirebaseActive = () => isFirebaseConfigured;

// === AUTHENTICATION SERVICES ===
export const loginWithGoogle = async (): Promise<UserProfile> => {
  if (isFirebaseConfigured) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      };
    } catch (error) {
      console.error("Lỗi đăng nhập Firebase Google:", error);
      throw error;
    }
  } else {
    // LocalStorage mock login (Simulate using default user email)
    const mockUser: UserProfile = {
      uid: "mock-user-123",
      email: "dinhthitrinh040690@gmail.com",
      displayName: "Cô Trịnh (Thử nghiệm)",
      photoURL: "https://api.dicebear.com/7.x/adventurer/svg?seed=Trinh"
    };
    localStorage.setItem("linkhub_mock_user", JSON.stringify(mockUser));
    return mockUser;
  }
};

export const loginWithMockEmail = async (customEmail: string, customName: string): Promise<UserProfile> => {
  const emailVal = customEmail.trim() || "guest@gmail.com";
  const nameVal = customName.trim() || "Người dùng ẩn danh";
  const mockUser: UserProfile = {
    uid: "mock-uid-" + Math.random().toString(36).substring(2, 9),
    email: emailVal,
    displayName: nameVal,
    photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(nameVal)}`
  };
  localStorage.setItem("linkhub_mock_user", JSON.stringify(mockUser));
  return mockUser;
};

export const logoutUser = async (): Promise<void> => {
  if (isFirebaseConfigured) {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Lỗi đăng xuất Firebase:", error);
      throw error;
    }
  } else {
    localStorage.removeItem("linkhub_mock_user");
  }
};

export const subscribeToAuth = (callback: (user: UserProfile | null) => void): (() => void) => {
  if (isFirebaseConfigured) {
    return onAuthStateChanged(auth, (user: FirebaseUser | null) => {
      if (user) {
        callback({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL
        });
      } else {
        callback(null);
      }
    });
  } else {
    // Local mock checking
    const checkUser = () => {
      const stored = localStorage.getItem("linkhub_mock_user");
      if (stored) {
        try {
          callback(JSON.parse(stored));
        } catch {
          callback(null);
        }
      } else {
        callback(null);
      }
    };
    
    // Run initially
    checkUser();
    
    // Setup listener for storage changes (or interval as local fallback)
    const interval = setInterval(checkUser, 1000);
    return () => clearInterval(interval);
  }
};

// === FIRESTORE CRUD OPERATIONS ===
export const fetchLinks = async (): Promise<Link[]> => {
  if (isFirebaseConfigured) {
    const path = "links";
    try {
      const q = collection(db, path);
      const snapshot = await getDocs(q);
      const links: Link[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        links.push({
          id: docSnap.id,
          title: data.title,
          url: data.url,
          description: data.description || "",
          category: data.category || "",
          notes: data.notes || "",
          pinned: !!data.pinned,
          isPublic: data.isPublic !== false, // Default is true (public)
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt || new Date().toISOString(),
          creatorEmail: data.creatorEmail,
          creatorId: data.creatorId
        });
      });
      return links;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  } else {
    // LocalStorage list
    const stored = localStorage.getItem("linkhub_links");
    return stored ? JSON.parse(stored) : [];
  }
};

export const addLink = async (linkData: Omit<Link, "id" | "createdAt" | "updatedAt">): Promise<Link> => {
  const newId = isFirebaseConfigured 
    ? "link_" + Math.random().toString(36).substring(2, 15)
    : "local_" + Date.now().toString(36);
    
  const nowStr = new Date().toISOString();
  const newLink: Link = {
    ...linkData,
    id: newId,
    createdAt: nowStr,
    updatedAt: nowStr
  };

  if (isFirebaseConfigured) {
    const path = `links/${newId}`;
    try {
      const docRef = doc(db, "links", newId);
      await setDoc(docRef, {
        ...linkData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return newLink;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    const links = await fetchLinks();
    links.push(newLink);
    localStorage.setItem("linkhub_links", JSON.stringify(links));
    return newLink;
  }
};

export const updateLink = async (linkId: string, linkData: Partial<Omit<Link, "id" | "createdAt" | "updatedAt" | "creatorEmail" | "creatorId">>): Promise<void> => {
  if (isFirebaseConfigured) {
    const path = `links/${linkId}`;
    try {
      const docRef = doc(db, "links", linkId);
      await updateDoc(docRef, {
        ...linkData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const links = await fetchLinks();
    const index = links.findIndex(l => l.id === linkId);
    if (index !== -1) {
      links[index] = {
        ...links[index],
        ...linkData,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem("linkhub_links", JSON.stringify(links));
    }
  }
};

export const deleteLink = async (linkId: string): Promise<void> => {
  if (isFirebaseConfigured) {
    const path = `links/${linkId}`;
    try {
      const docRef = doc(db, "links", linkId);
      await deleteDoc(docRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  } else {
    const links = await fetchLinks();
    const filtered = links.filter(l => l.id !== linkId);
    localStorage.setItem("linkhub_links", JSON.stringify(filtered));
  }
};

export const togglePin = async (linkId: string, pinned: boolean): Promise<void> => {
  await updateLink(linkId, { pinned });
};

// === PIN CODE CONFIGURATION SERVICES ===
export const getAdminPin = async (): Promise<string> => {
  if (isFirebaseConfigured) {
    try {
      const docRef = doc(db, "settings", "admin_config");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const pin = docSnap.data().pin;
        if (pin) {
          localStorage.setItem("linkhub_admin_pin", pin);
          return pin;
        }
      }
    } catch (e) {
      console.warn("Could not fetch PIN from Firestore, using localStorage:", e);
    }
  }
  return localStorage.getItem("linkhub_admin_pin") || "1234";
};

export const setAdminPin = async (newPin: string): Promise<boolean> => {
  localStorage.setItem("linkhub_admin_pin", newPin);
  if (isFirebaseConfigured) {
    try {
      const docRef = doc(db, "settings", "admin_config");
      await setDoc(docRef, { pin: newPin }, { merge: true });
      return true;
    } catch (e) {
      console.error("Could not sync PIN to Firestore:", e);
      return false;
    }
  }
  return true;
};
