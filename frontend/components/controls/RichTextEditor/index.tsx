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

const RichTextEditor: FC<RichTextEditorProps> = (props) => {
  const modules = !props.disabled ? { toolbar: true } : { toolbar: false };

  return (
    <ReactQuill
      className={`admin-richtext ${props.disabled ? "is-disabled" : ""}`}
      theme="snow"
      value={props.value}
      // Quill reports its own HTML normalisation as an "api" change when it loads a value;
      // forwarding that would mark the form dirty without any user edit.
      onChange={(value, _delta, source) => {
        if (source === "user") props.onChange(value);
      }}
      placeholder={props.placeholder}
      readOnly={props.disabled}
      modules={modules}
    />
  );
};

export default RichTextEditor;
