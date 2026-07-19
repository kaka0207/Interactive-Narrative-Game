export interface SaveSlotSummary {
  saveId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  hasState: boolean;
  day?: number;
  chapterId?: string;
}
