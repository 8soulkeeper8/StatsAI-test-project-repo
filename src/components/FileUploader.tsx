interface Props {
  onUpload: (file: File) => void;
  loading: boolean;
}

export default function FileUploader({
  onUpload,
  loading,
}: Props) {
  return (
    <label className="upload-zone">
      <div className="upload-icon">↑</div>

      <h3>Загрузите файл с продажами</h3>

      <p>Перетащите CSV или нажмите для выбора</p>

      <span className="upload-format">CSV · до 2 МБ</span>

      <input
        type="file"
        accept=".csv,text/csv"
        disabled={loading}
        onChange={(e) => {
          const file = e.target.files?.[0];

          if (file) onUpload(file);

          e.currentTarget.value = "";
        }}
      />
    </label>
  );
}