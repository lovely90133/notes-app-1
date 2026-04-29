import { isToday, isAfter, isBefore, startOfDay, endOfDay } from "date-fns";
import Note from "./Note";
import { useConfirm } from "material-ui-confirm";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";

const FILTER_OPTIONS = [
  { value: "all", label: "全部" },
  { value: "today", label: "今天到期" },
  { value: "overdue", label: "已过期" },
  { value: "future", label: "未来提醒" },
  { value: "none", label: "没有提醒" },
];

const Results = ({ notes, setNotes, handleOpen, filterType, setFilterType }) => {
  const confirm = useConfirm();
  const now = new Date();

  const filterNotes = (note) => {
    if (!note.reminder) {
      return filterType === "all" || filterType === "none";
    }

    const reminderDate = new Date(note.reminder);
    const startOfToday = startOfDay(now);
    const endOfToday = endOfDay(now);

    switch (filterType) {
      case "all":
        return true;
      case "today":
        return isToday(reminderDate);
      case "overdue":
        return isBefore(reminderDate, startOfToday);
      case "future":
        return isAfter(reminderDate, endOfToday);
      case "none":
        return false;
      default:
        return true;
    }
  };

  const deleteNote = (id) => {
    confirm({ description: "This note will be permanently deleted." })
      .then(() => {
        const filteredNotes = notes.filter((n) => n.id !== id);
        localStorage.setItem("notes", JSON.stringify(filteredNotes));
        setNotes(filteredNotes);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const archiveNote = (id) => {
    setNotes(
      notes.map((n) => {
        return n.id === id
          ? {
              ...n,
              archived: !n.archived,
            }
          : n;
      })
    );
  };

  const moveNote = (id) => {
    const filteredNote = notes.filter((n) => n.id === id);
    const [noteObj] = filteredNote;
    const copy = [...notes];
    copy.push(copy.splice(copy.indexOf(noteObj), 1)[0]);
    setNotes(copy);
  };

  const noteProps = {
    notes,
    deleteNote,
    archiveNote,
    moveNote,
    handleOpen,
  };

  const filteredNotes = notes.filter(filterNotes);

  const activeNotes = filteredNotes
    .filter((n) => !n.archived)
    .map((n) => <Note key={n.id} id={n.id} {...noteProps} />);

  const archivedNotes = filteredNotes
    .filter((n) => n.archived)
    .map((n) => <Note key={n.id} id={n.id} {...noteProps} />);

  const styles = {
    display: "flex",
    flexWrap: "wrap",
    margin: "20px 30px 10px 10px",
  };

  const filterContainerStyle = {
    margin: "15px 10px 5px 10px",
    padding: "10px",
    borderBottom: "1px solid #e0e0e0",
  };

  const handleFilterChange = (value) => {
    setFilterType(value);
  };

  return (
    <>
      <div style={filterContainerStyle}>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: "8px" }}>
          {FILTER_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              onClick={() => handleFilterChange(option.value)}
              color={filterType === option.value ? "primary" : "default"}
              variant={filterType === option.value ? "filled" : "outlined"}
              sx={{ marginBottom: "8px" }}
            />
          ))}
        </Stack>
      </div>
      <div style={styles}>{activeNotes}</div>
      {archivedNotes.length > 0 && (
        <>
          <div style={{ margin: "10px 15px", fontWeight: "bold", color: "#666" }}>
            已归档
          </div>
          <div style={styles}>{archivedNotes}</div>
        </>
      )}
    </>
  );
};

export default Results;
