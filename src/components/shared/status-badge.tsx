import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AttendanceStatus } from "@/types/attendance";
import type { CounselingStatus, DisciplineStatus } from "@/types/discipline";

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  if (status === "Hadir") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" />
        Hadir
      </Badge>
    );
  }
  if (status === "Terlambat") {
    return (
      <Badge variant="warning">
        <Clock className="h-3 w-3" />
        Terlambat
      </Badge>
    );
  }
  return (
    <Badge variant="danger">
      <XCircle className="h-3 w-3" />
      Tidak Hadir
    </Badge>
  );
}

export function DisciplineStatusBadge({ status }: { status: DisciplineStatus }) {
  if (status === "Normal") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" />
        Normal
      </Badge>
    );
  }
  if (status === "Perlu Perhatian") {
    return (
      <Badge variant="warning">
        <AlertCircle className="h-3 w-3" />
        Perlu Perhatian
      </Badge>
    );
  }
  return (
    <Badge variant="danger">
      <ShieldAlert className="h-3 w-3" />
      Pembinaan
    </Badge>
  );
}

export function CounselingStatusBadge({ status }: { status: CounselingStatus }) {
  if (status === "Selesai") {
    return <Badge variant="success">Selesai</Badge>;
  }
  if (status === "Dalam Pembinaan") {
    return <Badge variant="warning">Dalam Pembinaan</Badge>;
  }
  return <Badge variant="danger">Menunggu</Badge>;
}
