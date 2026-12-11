
export interface GalleryImage {
  id: string;
  wedding_id: string;
  image_url: string;
  caption?: string;
  position: number;
}

export interface GalleryImageInput {
  image_url: string;
  caption?: string;
  position?: number;
}
