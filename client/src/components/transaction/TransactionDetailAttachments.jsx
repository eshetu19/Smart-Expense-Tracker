
import AttachmentUpload from "./AttachmentUpload";

function TransactionDetailAttachments({ transactionId }) {
  if (!transactionId) return null;

  return (
    <AttachmentUpload
      transactionId={transactionId}
    />
  );
}

export default TransactionDetailAttachments;
