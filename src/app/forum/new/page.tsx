import type { Metadata } from "next";
import Link from "next/link";
import { NewThreadForm } from "@/components/NewThreadForm";

export const metadata: Metadata = {
  title: "Đặt câu hỏi mới",
  description:
    "Khởi tạo thảo luận, hỏi đáp hoặc chia sẻ writeup mới trên diễn đàn TechBlog — hungsysadmin.",
};

export default function NewThreadPage() {
  return (
    <div className="container" style={{ maxWidth: "52rem" }}>
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Điều hướng">
          <Link href="/">Trang chủ</Link>
          <span>/</span>
          <Link href="/forum">Diễn đàn</Link>
          <span>/</span>
          <span>Đặt câu hỏi</span>
        </nav>
        <h1 className="page-title">Tạo thảo luận mới</h1>
        <p className="page-subtitle">
          Mô tả rõ ngữ cảnh hệ thống, phiên bản, log lỗi hoặc cấu hình (đã che bí mật) để cộng đồng
          hỗ trợ nhanh và chính xác nhất.
        </p>
      </header>

      <NewThreadForm />
    </div>
  );
}
