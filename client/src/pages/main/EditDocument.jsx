// client/src/pages/EditDocument.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSupplier } from "../../context/supplierContext";
import Editor from "../components/Editor";

const EditDocument = () => {
  const { id: documentId } = useParams(); // from route /document/:id
  const { quill } = useSupplier();

  const [isModified, setIsModified] = useState(false);
  const [currentDoc, setCurrentDoc] = useState(null);

  // ✅ Load document from backend
  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const res = await fetch(
          `http://localhost:8000/api/v1/documents/${documentId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        const data = await res.json();

        if (data.content && quill) {
          quill.setContents(data.content); // populate editor with saved content
          quill.enable();
          setCurrentDoc(data);
        }
      } catch (err) {
        console.error("❌ Failed to load document:", err);
      }
    };

    if (quill) fetchDoc();
  }, [quill, documentId]);

  // ✅ Track local changes
  useEffect(() => {
    if (quill == null) return;

    const handler = (delta, oldDelta, source) => {
      if (source !== "user") return;
      setIsModified(true);
    };

    quill.on("text-change", handler);

    return () => {
      quill.off("text-change", handler);
    };
  }, [quill]);

  // ✅ Save to backend
  const saveDocument = async () => {
    if (!currentDoc) return;
    try {
      await fetch(`http://localhost:8000/api/v1/documents/${documentId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ content: quill.getContents() }),
      });
      setIsModified(false);
      console.log("💾 Document saved!");
    } catch (err) {
      console.error("❌ Failed to save document:", err);
    }
  };

  // ✅ Auto-save every 5s if modified
  useEffect(() => {
    if (quill == null) return;

    const interval = setInterval(() => {
      if (isModified) saveDocument();
    }, 5000);

    return () => clearInterval(interval);
  }, [quill, isModified, currentDoc]);

  return (
    <div className="editor-page">
      <h2>Editing Document</h2>
      <Editor />
    </div>
  );
};

export default EditDocument;
