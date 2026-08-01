export type ActionState = {
  success: boolean;
  message?: string;
  error?: {
    code: string;
    message: string;
    table?: string;
    action?: string;
  };
};
