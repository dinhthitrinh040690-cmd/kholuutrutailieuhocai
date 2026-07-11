/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Link {
  id: string;
  title: string;
  url: string;
  description: string;
  category: string;
  notes: string;
  pinned: boolean;
  isPublic: boolean;
  createdAt: string; // ISO String
  updatedAt: string; // ISO String
  creatorEmail: string;
  creatorId: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface SystemStats {
  total: number;
  publicCount: number;
  privateCount: number;
  pinnedCount: number;
}

export interface CategoryStat {
  category: string;
  count: number;
}
