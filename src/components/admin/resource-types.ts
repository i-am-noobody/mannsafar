export type AdminFieldType =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "select"
  | "date"
  | "time"
  | "email"
  | "image";

export type AdminFieldOption = {
  value: string;
  label: string;
};

export type AdminResourceField = {
  name: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  nullable?: boolean;
  helper?: string;
  rows?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  options?: AdminFieldOption[];
  optionsEndpoint?: string;
  optionLabel?: string;
  optionValue?: string;
  valueType?: "number";
};

export type AdminResourceColumn = {
  key: string;
  label: string;
  format?: "date" | "boolean" | "weekday" | "enum";
};
