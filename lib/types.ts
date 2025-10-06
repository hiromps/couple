export interface Couple {
  id: string;
  partner1Id: string;
  partner2Id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  coupleId: string;
  authorId: string;
  content: string;
  imageUrl?: string;
  likes: string[];
  replies: {
    id: string;
    authorId: string;
    content: string;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  imageUrl?: string;
  isRead: boolean;
  createdAt: Date;
} 