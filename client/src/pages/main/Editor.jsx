// client/src/components/Editor.jsx
import React, { useCallback } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { useSupplier } from '../../context/supplierContext';
import QuillCursors from 'quill-cursors';

Quill.register('modules/cursors', QuillCursors);

const Editor = () => {
  const { darkMode, setQuill } = useSupplier();

  const wrapperRef = useCallback(
    (wrapper) => {
      if (wrapper == null) return;
      wrapper.innerHTML = ''; // reset editor wrapper

      const editor = document.createElement('div');
      editor.style.minHeight = '30em';
      editor.style.maxHeight = '80em';
      editor.style.borderRadius = '10px';

      if (darkMode) {
        editor.classList.add('bg-dark', 'text-white');
        editor.style.color = 'white';
      } else {
        editor.classList.add('bg-light', 'text-black');
        editor.style.color = 'black';
      }

      wrapper.append(editor);

      const q = new Quill(editor, {
        theme: 'snow',
        modules: {
          cursors: true,
          toolbar: [
            [{ header: [1, 2, false] }],
            ['bold', 'italic', 'underline'],
            ['image', 'code-block'],
          ],
        },
      });

      q.disable();
      q.setText('Loading...');
      setQuill(q);
    },
    [darkMode, setQuill]
  );

  return <div className="container" ref={wrapperRef}></div>;
};

export default Editor;
