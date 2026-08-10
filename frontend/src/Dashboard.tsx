import { useEffect, useState } from "react";

interface DashboardProps {
  onLogout: () => void;
}

interface Document {
  id: number;
  filename: string;
  file_path: string;
  extracted_text?: string;
  user_id: number;
}

function Dashboard({ onLogout }: DashboardProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [loadingDocuments, setLoadingDocuments] = useState(true);

  const [summary, setSummary] = useState("");
  const [summarizingId, setSummarizingId] = useState<number | null>(null);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [askingId, setAskingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");

  const API_URL = "http://127.0.0.1:8000";

  // Get JWT token
  const getToken = () => {
    return localStorage.getItem("access_token");
  };

  // Load user's documents
  const loadDocuments = async () => {
    const token = getToken();

    if (!token) {
      onLogout();
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/documents/my-documents`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        onLogout();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load documents");
      }

      const data = await response.json();
      setDocuments(data);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load documents.");
    } finally {
      setLoadingDocuments(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // Upload document
  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage("Please select a PDF or TXT file.");
      return;
    }

    const token = getToken();

    if (!token) {
      onLogout();
      return;
    }

    const formData = new FormData();
    formData.append("file", selectedFile);

    setUploading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/documents/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        onLogout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setMessage("Document uploaded successfully! 🎉");
      setSelectedFile(null);

      // Reset file input
      const fileInput = document.getElementById(
        "file-input"
      ) as HTMLInputElement;

      if (fileInput) {
        fileInput.value = "";
      }

      // Refresh documents
      await loadDocuments();
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  // Summarize document
  const handleSummarize = async (documentId: number) => {
    const token = getToken();

    if (!token) {
      onLogout();
      return;
    }

    setSummarizingId(documentId);
    setSummary("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/documents/${documentId}/summarize`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        onLogout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Summarization failed");
      }

      setSummary(data.summary);
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Summarization failed.");
      }
    } finally {
      setSummarizingId(null);
    }
  };

  // Ask AI about document
  const handleAskQuestion = async (documentId: number) => {
    if (!question.trim()) {
      setMessage("Please enter a question.");
      return;
    }

    const token = getToken();

    if (!token) {
      onLogout();
      return;
    }

    setAskingId(documentId);
    setAnswer("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/documents/${documentId}/ask`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question,
          }),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("access_token");
        onLogout();
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Question failed");
      }

      setAnswer(data.answer);
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage("Failed to get answer.");
      }
    } finally {
      setAskingId(null);
    }
  };

  return (
    <div className="dashboard">

      {/* HEADER */}
      <header className="dashboard-header">
        <div>
          <h1>LexInsight AI ⚖️</h1>
          <p>AI-powered legal document intelligence</p>
        </div>

        <button
          onClick={onLogout}
          className="logout-button"
        >
          Logout
        </button>
      </header>

      {/* MAIN */}
      <main className="dashboard-content">

        {/* WELCOME */}
        <section className="welcome-card">
          <h2>Welcome to LexInsight AI 👋</h2>

          <p>
            Upload your legal documents and let AI summarize
            them or answer questions about their contents.
          </p>
        </section>

        {/* MESSAGE */}
        {message && (
          <div className="message-box">
            {message}
          </div>
        )}

        {/* UPLOAD */}
        <section className="feature-card upload-card">

          <div className="feature-icon">
            📄
          </div>

          <h2>Upload Document</h2>

          <p>
            Upload a PDF or TXT legal document.
          </p>

          <input
            id="file-input"
            type="file"
            accept=".pdf,.txt"
            onChange={(event) => {
              const file = event.target.files?.[0] || null;
              setSelectedFile(file);
            }}
          />

          {selectedFile && (
            <p className="selected-file">
              Selected: <strong>{selectedFile.name}</strong>
            </p>
          )}

          <button
            className="feature-button"
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Document"}
          </button>

        </section>

        {/* DOCUMENTS */}
        <section className="documents-section">

          <h2>📚 My Documents</h2>

          {loadingDocuments ? (
            <p>Loading documents...</p>
          ) : documents.length === 0 ? (
            <div className="empty-state">
              <p>No documents uploaded yet.</p>
              <p>Upload your first legal document above.</p>
            </div>
          ) : (
            <div className="documents-list">

              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="document-card"
                >

                  <div className="document-info">

                    <div className="document-icon">
                      📄
                    </div>

                    <div>
                      <h3>{doc.filename}</h3>
                      <p>Document ID: {doc.id}</p>
                    </div>

                  </div>

                  {/* ACTIONS */}
                  <div className="document-actions">

                    <button
                      className="feature-button"
                      onClick={() =>
                        handleSummarize(doc.id)
                      }
                      disabled={
                        summarizingId === doc.id
                      }
                    >
                      {summarizingId === doc.id
                        ? "Summarizing..."
                        : "✨ Summarize"}
                    </button>

                  </div>

                  {/* SUMMARY */}
                  {summarizingId === doc.id && (
                    <div className="result-box">
                      <p>AI is analyzing your document...</p>
                    </div>
                  )}

                  {summary &&
                    summarizingId === null && (
                      <div className="result-box">
                        <h3>✨ AI Summary</h3>
                        <p>{summary}</p>
                      </div>
                    )}

                  {/* ASK AI */}
                  <div className="ask-section">

                    <h3>💬 Ask AI</h3>

                    <div className="question-row">

                      <input
                        type="text"
                        placeholder="Ask something about this document..."
                        value={question}
                        onChange={(event) =>
                          setQuestion(event.target.value)
                        }
                      />

                      <button
                        className="feature-button"
                        onClick={() =>
                          handleAskQuestion(doc.id)
                        }
                        disabled={
                          askingId === doc.id
                        }
                      >
                        {askingId === doc.id
                          ? "Thinking..."
                          : "Ask AI"}
                      </button>

                    </div>

                    {answer && (
                      <div className="result-box">
                        <h3>🤖 AI Answer</h3>
                        <p>{answer}</p>
                      </div>
                    )}

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>

    </div>
  );
}

export default Dashboard;