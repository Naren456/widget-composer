/** A compressed design reference held in memory until the message is sent. */
export type ReferenceImage = { uri: string; base64: string; mediaType: "image/jpeg" };

export type ComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  /** Website attached with the + button, shown as a chip above the input. */
  attachedUrl: string | null;
  onAttachUrl: (url: string | null) => void;
  attachedImage: ReferenceImage | null;
  onAttachImage: (image: ReferenceImage | null) => void;
  onSend: () => void;
  /** A reply is still being built; sending again waits for it. */
  busy?: boolean;
};
