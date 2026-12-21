import { FC } from "react";
import ReactQuill from "react-quill-new";

import "react-quill-new/dist/quill.snow.css";
import "./style.css";

type RichTextEditorProps = {
  value: string;
  placeholder?: string;
  onChange: (...event: unknown[]) => void;
  disabled?: boolean;
};

const FORMATS = ["header", "bold", "italic", "underline", "link", "list"];

const RichTextEditor: FC<RichTextEditorProps> = (props) => {
  const modules = !props.disabled ? { toolbar: true } : { toolbar: false };

  return (
    <ReactQuill
      className={`admin-richtext ${props.disabled ? "is-disabled" : ""}`}
      theme="snow"
      value={props.value}
      // Quill emits "api" changes when normalising a loaded value; only user edits should dirty the form.
      onChange={(value, _delta, source) => {
        if (source === "user") props.onChange(value);
      }}
      placeholder={props.placeholder}
      readOnly={props.disabled}
      modules={modules}
      formats={FORMATS}
    />
  );
};

export default RichTextEditor;
