import os
from pathlib import Path
from typing import Optional, List, Dict, Any
from core.logger import backend_logger, error_logger

class FileService:
    """
    On-Demand File & Folder Attachment Processor for Sprint 2.
    Privacy First: No indexing, no vector memory, no background scanning.
    Files & folders are read strictly on-demand during prompt assembly.
    """
    @staticmethod
    def extract_file_content(file_path: str) -> str:
        path = Path(file_path)
        if not path.exists():
            return f"[Attachment File Not Found: {file_path}]"

        ext = path.suffix.lower()
        backend_logger.info(f"Extracting file content on-demand: {path.name} ({ext})")

        try:
            # 1. Plain Text, Markdown, CSV, Code files
            if ext in [".txt", ".md", ".csv", ".py", ".js", ".ts", ".json", ".html", ".css", ".xml", ".yaml", ".yml"]:
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()

            # 2. PDF Files
            elif ext == ".pdf":
                try:
                    from pypdf import PdfReader
                    reader = PdfReader(str(path))
                    text_pages = []
                    for i, page in enumerate(reader.pages):
                        page_text = page.extract_text() or ""
                        text_pages.append(f"--- Page {i+1} ---\n{page_text}")
                    return "\n\n".join(text_pages)
                except Exception as e:
                    error_logger.error(f"Failed to read PDF {path.name}: {e}")
                    return f"[Error reading PDF file {path.name}: {e}]"

            # 3. DOCX Files
            elif ext == ".docx":
                try:
                    import docx
                    doc = docx.Document(str(path))
                    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
                    return "\n".join(paragraphs)
                except Exception as e:
                    error_logger.error(f"Failed to read DOCX {path.name}: {e}")
                    return f"[Error reading DOCX file {path.name}: {e}]"

            # 4. Image Files (Placeholder descriptor for Vision models)
            elif ext in [".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]:
                file_size_kb = round(path.stat().st_size / 1024, 1)
                return f"[Attached Image File: {path.name} | Size: {file_size_kb} KB | Format: {ext.upper()}]"

            else:
                with open(path, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()

        except Exception as e:
            error_logger.error(f"Error reading file attachment {file_path}: {e}")
            return f"[Error reading attachment {path.name}: {str(e)}]"

    @staticmethod
    def inspect_folder_on_demand(folder_path: str, max_depth: int = 2) -> str:
        """
        On-demand folder inspector. Reads folder directory tree only when explicitly requested by prompt.
        No database persistence, no indexing.
        """
        path = Path(folder_path)
        if not path.exists() or not path.is_dir():
            return f"[Folder Path Not Found or Inaccessible: {folder_path}]"

        backend_logger.info(f"On-demand folder inspection: {folder_path}")
        lines = [f"📁 Attached Workspace Folder: {path.name} ({path.resolve()})", "Files & Subdirectories:"]

        try:
            for root, dirs, files in os.walk(path):
                # Skip hidden directories & node_modules/__pycache__
                dirs[:] = [d for d in dirs if not d.startswith(".") and d not in ["node_modules", "__pycache__", "venv", ".git"]]
                rel_path = os.path.relpath(root, path)
                depth = 0 if rel_path == "." else rel_path.count(os.sep) + 1
                if depth > max_depth:
                    continue

                indent = "  " * depth
                folder_name = os.path.basename(root) if rel_path != "." else "."
                lines.append(f"{indent}📂 {folder_name}/")

                for file in files:
                    if not file.startswith("."):
                        file_path = os.path.join(root, file)
                        size_kb = round(os.path.getsize(file_path) / 1024, 1)
                        lines.append(f"{indent}  📄 {file} ({size_kb} KB)")

            return "\n".join(lines)
        except Exception as e:
            error_logger.error(f"Failed to inspect folder {folder_path}: {e}")
            return f"[Error inspecting folder {folder_path}: {e}]"
