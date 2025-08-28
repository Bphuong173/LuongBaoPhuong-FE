import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import "./App.css";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import TableSortLabel from "@mui/material/TableSortLabel";
import Box from "@mui/material/Box";
import { visuallyHidden } from "@mui/utils";
import IconButton from "@mui/material/IconButton";
import AppBar from "@mui/material/AppBar";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";
import SearchIcon from "@mui/icons-material/Search";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button"; // Re-import Button for "Add row" button
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit"; // Changed LaunchIcon to EditIcon
import SettingsIcon from "@mui/icons-material/Settings";
import RefreshIcon from "@mui/icons-material/Refresh";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import Badge from "@mui/material/Badge";
import DownloadIcon from "@mui/icons-material/Download";
import ShareIcon from "@mui/icons-material/Share";
import Checkbox from "@mui/material/Checkbox";

interface RowData {
  id: string;
  primary_bio: string;
  name: string;
  language: string;
  version: string;
  state: string;
  created_date: string;
  state_code: string; // New field for state abbreviations
  display_id: string; // New field for formatted ID like "a-1111"
  is_primary: boolean; // New field for the "Primary" tag
  selected: boolean; // New field for row selection
}

function App() {
  const [data, setData] = useState<RowData[]>([]);
  const [allData, setAllData] = useState<RowData[]>([]); // To store all fetched data
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(0);
  const rowsPerPage = 50; // Number of rows to display per "page"

  const [sortBy, setSortBy] = useState<keyof RowData | "">("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [showSearchInput, setShowSearchInput] = useState<boolean>(false); // New state for search input visibility

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    return data.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(lowerCaseSearchTerm)
      )
    );
  }, [data, searchTerm]);

  const sortedData = useMemo(() => {
    if (!sortBy) return filteredData;

    // Introduce a temporary variable with a clearer type
    const currentSortBy: keyof RowData = sortBy as keyof RowData;

    return [...filteredData].sort((a, b) => {
      const valueA = a[currentSortBy];
      const valueB = b[currentSortBy];

      if (typeof valueA === "string" && typeof valueB === "string") {
        return sortDirection === "asc"
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      }
      // Fallback for non-string types or if types are mixed (though RowData specifies strings)
      if (valueA < valueB) return sortDirection === "asc" ? -1 : 1;
      if (valueA > valueB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortBy, sortDirection]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const toggleSearchInput = () => {
    setShowSearchInput((prev) => !prev);
    if (showSearchInput) {
      setSearchTerm(''); // Clear search term when hiding input
    }
  };

  const handleSortRequest = (property: keyof RowData) => {
    const isAsc = sortBy === property && sortDirection === "asc";
    setSortDirection(isAsc ? "desc" : "asc");
    setSortBy(property);
  };

  const [editingCell, setEditingCell] = useState<{
    id: string;
    field: string;
  } | null>(null);
  const [editedValue, setEditedValue] = useState<string>("");

  const handleAddRow = () => {
    const newId = `temp-${Date.now()}`;
    const newRow: RowData = {
      id: newId,
      primary_bio: "",
      name: "",
      language: "",
      version: "",
      state: "",
      created_date: new Date().toISOString().split("T")[0],
      state_code: "", // Default for new row
      display_id: `temp-${Date.now()}`.substring(0, 7), // Generate a simple display_id
      is_primary: false,
      selected: false,
    };
    setAllData((prevData) => [newRow, ...prevData]);
    setData((prevData) => [newRow, ...prevData]);
    setEditingCell({ id: newId, field: "primary_bio" });
    setEditedValue("");
  };

  const handleEditClick = (id: string, field: string, value: string) => {
    setEditingCell({ id, field });
    setEditedValue(value);
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEditedValue(event.target.value);
  };

  const handleSaveEdit = (id: string, field: string) => {
    // Basic validation: ensure the field is not empty if it's a critical field
    if (
      editedValue.trim() === "" &&
      (field === "name" || field === "primary_bio")
    ) {
      alert("This field cannot be empty!");
      return;
    }

    const updatedData = data.map((row) =>
      row.id === id ? { ...row, [field]: editedValue } : row
    );
    setData(updatedData);

    const updatedAllData = allData.map((row) =>
      row.id === id ? { ...row, [field]: editedValue } : row
    );
    setAllData(updatedAllData);

    setEditingCell(null);
    setEditedValue("");
  };

  const handleCancelEdit = () => {
    setEditingCell(null);
    setEditedValue("");
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement | HTMLInputElement>,
    id: string,
    field: string
  ) => {
    if (event.key === "Enter") {
      handleSaveEdit(id, field);
    } else if (event.key === "Escape") {
      handleCancelEdit();
    }
  };

  const observer = useRef<IntersectionObserver | null>(null);
  const lastRowRef = useCallback(
    (node: HTMLTableRowElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && data.length < allData.length) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, data, allData]
  );

  const applyCachedEdits = (currentData: RowData[]) => {
    const cachedEdits = localStorage.getItem("table_edits");
    if (cachedEdits) {
      const parsedEdits: { id: string; field: string; value: string }[] =
        JSON.parse(cachedEdits);
      let updatedData = [...currentData];
      parsedEdits.forEach((edit) => {
        updatedData = updatedData.map((row) =>
          row.id === edit.id ? { ...row, [edit.field]: edit.value } : row
        );
      });
      return updatedData;
    }
    return currentData;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          "https://microsoftedge.github.io/Demos/json-dummy-data/5MB.json"
        );
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        let jsonData: RowData[] = await response.json();
        // Simulate state and state_code based on original data
        const states = ["new customer", "served", "to contact", "pause"];
        const stateCodes = ["LA", "MN", "KS", "MO", "SD", "PA", "CT", "CA", "MS", "TN", "ND", "WA", "KY", "CO", "OR", "FL", "RI"];

        jsonData = jsonData.map((row, index) => ({
          ...row,
          // Map original 'state' field to 'version' for display, and generate a new 'state' for status
          // Original API 'state' is actually what we want for version display (e.g., active, pending)
          // For demonstration, let's map the original version field to the desired state text
          // And generate state_code from index
          version: states[Math.floor(Math.random() * states.length)], // This is the 'state' text that will go into 'version' column
          state: row.state, // Keep original state (active/pending) for internal use or another column
          state_code: stateCodes[index % stateCodes.length], // Generate state code
          display_id: `${index < 9 ? 'a' : 'b'}-${Math.floor(1000 + Math.random() * 9000)}`,
          is_primary: Math.random() > 0.8, // Randomly assign some as primary
          selected: false,
        }));

        jsonData = applyCachedEdits(jsonData); // Apply cached edits on initial load
        setAllData(jsonData);
        setData(jsonData.slice(0, rowsPerPage));
      } catch (e: unknown) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (allData.length > 0 && page > 0) {
      const newRows = allData.slice(
        page * rowsPerPage,
        (page + 1) * rowsPerPage
      );
      setData((prevData) => [...prevData, ...newRows]);
    }
  }, [page, allData, rowsPerPage]);

  // Save edits to local storage
  useEffect(() => {
    if (allData.length > 0) {
      const currentEdits: { id: string; field: string; value: string }[] = [];

      const isEditableField = (field: string): field is keyof RowData => {
        return (field === 'primary_bio' || field === 'name' || field === 'language' || field === 'version' || field === 'state' || field === 'created_date' || field === 'state_code');
      };

      allData.forEach(row => {
        Object.keys(row).forEach(field => {
          if (isEditableField(field) && typeof row[field] === 'string') {
            currentEdits.push({ id: row.id, field: field, value: row[field] });
          }
        });
      });
      localStorage.setItem('table_edits', JSON.stringify(currentEdits));
    }
  }, [allData]); // Re-save all data when allData changes (including edits)

  if (loading && data.length === 0) return <div>Loading data...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div style={{ padding: "0px" }}>
      <AppBar position="static" color="default" elevation={0} style={{ marginBottom: "16px", background: 'white', borderBottom: '1px solid #e0e0e0', padding: '0 16px' }}>
        <Toolbar style={{ justifyContent: "space-between", minHeight: '56px' }}>
          <Box style={{ display: 'flex', alignItems: 'center' }}>
            <IconButton color="inherit" size="small" style={{ marginRight: '8px' }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="body2" color="textSecondary" style={{ marginRight: '16px' }}>
              Tables
            </Typography>
            <Typography variant="subtitle1" style={{ display: 'flex', alignItems: 'center', fontWeight: 'bold' }}>
              Table name
              <IconButton size="small" color="inherit" style={{ marginLeft: '4px' }}>
                <EditIcon fontSize="small" />
              </IconButton>
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddRow}
              size="small"
              sx={{
                backgroundColor: '#f5f5f5',
                color: 'black',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#e0e0e0',
                  borderColor: '#d0d0d0',
                  boxShadow: 'none',
                },
              }}
            >
              Add row
            </Button>
            <Button
              variant="outlined"
              startIcon={<FilterListIcon />}
              size="small"
              sx={{
                backgroundColor: '#f5f5f5',
                color: 'black',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#e0e0e0',
                  borderColor: '#d0d0d0',
                  boxShadow: 'none',
                },
              }}
            >
              Filter
            </Button>
            <Badge badgeContent={1} color="error">
              <Button
                variant="outlined"
                startIcon={<SortIcon />}
                endIcon={<KeyboardArrowDownIcon />}
                size="small"
                sx={{
                  backgroundColor: '#f5f5f5',
                  color: 'black',
                  borderColor: '#e0e0e0',
                  textTransform: 'none',
                  boxShadow: 'none',
                  '&:hover': {
                    backgroundColor: '#e0e0e0',
                    borderColor: '#d0d0d0',
                    boxShadow: 'none',
                  },
                }}
              >
                Sort
              </Button>
            </Badge>
            <IconButton color="inherit" size="small" onClick={toggleSearchInput}>
              <SearchIcon />
            </IconButton>
            {showSearchInput && (
              <TextField
                label="Search"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={handleSearchChange}
                style={{ width: '180px' }}
                autoFocus
              />
            )}
            <Button
              variant="outlined"
              startIcon={<ViewColumnIcon />}
              endIcon={<KeyboardArrowDownIcon />}
              size="small"
              sx={{
                backgroundColor: '#f5f5f5',
                color: 'black',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#e0e0e0',
                  borderColor: '#d0d0d0',
                  boxShadow: 'none',
                },
              }}
            >
              Fields
            </Button>
            <IconButton color="inherit" size="small">
              <RefreshIcon />
            </IconButton>
            <IconButton color="inherit" size="small">
              <SettingsIcon />
            </IconButton>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              size="small"
              sx={{
                backgroundColor: '#f5f5f5',
                color: 'black',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#e0e0e0',
                  borderColor: '#d0d0d0',
                  boxShadow: 'none',
                },
              }}
            >
              Download
            </Button>
            <Button
              variant="outlined"
              startIcon={<ShareIcon />}
              size="small"
              sx={{
                backgroundColor: '#f5f5f5',
                color: 'black',
                borderColor: '#e0e0e0',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#e0e0e0',
                  borderColor: '#d0d0d0',
                  boxShadow: 'none',
                },
              }}
            >
              Share
            </Button>
            <Button
              variant="outlined"
              endIcon={<KeyboardArrowDownIcon />}
              size="small"
              sx={{
                backgroundColor: '#fff3e0',
                color: '#e65100',
                borderColor: '#ffb74d',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  backgroundColor: '#ffe0b2',
                  borderColor: '#ff9800',
                  boxShadow: 'none',
                },
              }}
            >
              Action
            </Button>
            <Button
              variant="contained"
              size="small"
              sx={{
                background: 'linear-gradient(to right, #FF8A00, #FF0080)',
                color: 'white',
                textTransform: 'none',
                fontSize: '0.8rem',
                fontWeight: 'bold',
                boxShadow: 'none',
                '&:hover': {
                  boxShadow: 'none',
                  opacity: 0.9,
                },
              }}
            >
              Ask AI
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      <TableContainer
        component={Paper}
        style={{ maxHeight: "80vh", overflow: "auto", boxShadow: '0px 0px 5px rgba(0, 0, 0, 0.1)' }}
      >
        <Table stickyHeader aria-label="data table">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox" sx={{ borderRight: '1px solid #e0e0e0' }}>
                <Checkbox
                  color="primary"
                  // indeterminate={numSelected > 0 && numSelected < rowCount}
                  // checked={rowCount > 0 && numSelected === rowCount}
                  // onChange={onSelectAllClick}
                  inputProps={{ 'aria-label': 'select all desserts' }}
                />
              </TableCell>
              <TableCell sx={{ borderRight: '1px solid #e0e0e0' }}>
                #
              </TableCell>
              <TableCell
                sortDirection={sortBy === "display_id" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "display_id"}
                  direction={sortBy === "display_id" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("display_id")}
                >
                  A id
                  <Chip
                    label="Primary"
                    size="small"
                    sx={{
                      marginLeft: '8px',
                      backgroundColor: '#e0e0e0',
                      color: '#616161',
                      fontSize: '0.7rem',
                      height: '18px',
                      padding: '0 4px',
                    }}
                  />
                  {sortBy === "display_id" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={sortBy === "primary_bio" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "primary_bio"}
                  direction={sortBy === "primary_bio" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("primary_bio")}
                >
                  A bio
                  {sortBy === "primary_bio" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={sortBy === "name" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "name"}
                  direction={sortBy === "name" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("name")}
                >
                  # name
                  {sortBy === "name" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={sortBy === "language" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "language"}
                  direction={sortBy === "language" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("language")}
                >
                  language
                  {sortBy === "language" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={sortBy === "version" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "version"}
                  direction={sortBy === "version" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("version")}
                >
                  version
                  {sortBy === "version" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={sortBy === "state_code" ? sortDirection : false}
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "state_code"}
                  direction={sortBy === "state_code" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("state_code")}
                >
                  State
                  {sortBy === "state_code" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
              <TableCell
                sortDirection={
                  sortBy === "created_date" ? sortDirection : false
                }
                sx={{ borderRight: '1px solid #e0e0e0' }}
              >
                <TableSortLabel
                  active={sortBy === "created_date"}
                  direction={sortBy === "created_date" ? sortDirection : "asc"}
                  onClick={() => handleSortRequest("created_date")}
                >
                  Created date
                  {sortBy === "created_date" ? (
                    <Box component="span" sx={visuallyHidden}>
                      {sortDirection === "desc"
                        ? "sorted descending"
                        : "sorted ascending"}
                    </Box>
                  ) : null}
                </TableSortLabel>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedData.map((row, index) => {
              const isLastRow = sortedData.length === index + 1;
              const getChipColor = (value: string) => {
                switch (value.toLowerCase()) {
                  case 'new customer':
                    return { bgcolor: '#e0f2f7', color: '#0277bd' }; // Light blue/cyan
                  case 'served':
                    return { bgcolor: '#e8f5e9', color: '#2e7d32' }; // Light green
                  case 'to contact':
                    return { bgcolor: '#fff8e1', color: '#ef6c00' }; // Light orange
                  case 'pause':
                    return { bgcolor: '#ffebee', color: '#d32f2f' }; // Light red
                  default: return {}; // Return an empty sx object for default
                }
              };

              return (
                <TableRow key={row.id} ref={isLastRow ? lastRowRef : null} sx={{ borderBottom: '1px solid #e0e0e0' }}>
                  <TableCell padding="checkbox" sx={{ borderRight: '1px solid #e0e0e0' }}>
                    <Checkbox
                      color="primary"
                      checked={row.selected}
                      // onChange={(event) => { /* handle checkbox change */ }}
                      inputProps={{ 'aria-label': `select ${row.id}` }}
                    />
                  </TableCell>
                  <TableCell sx={{ borderRight: '1px solid #e0e0e0' }}>
                    {index + 1}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "display_id", String(row.display_id))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {row.display_id}
                      {row.is_primary && (
                        <Chip
                          label="Primary"
                          size="small"
                          sx={{
                            marginLeft: '8px',
                            backgroundColor: '#e0e0e0',
                            color: '#616161',
                            fontSize: '0.7rem',
                            height: '18px',
                            padding: '0 4px',
                          }}
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "primary_bio", String(row.primary_bio))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "primary_bio" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "primary_bio")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "primary_bio")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : (
                      row.primary_bio
                    )}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "name", String(row.name))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "name" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "name")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "name")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : (
                      row.name
                    )}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "language", String(row.language))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "language" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "language")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "language")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : (
                      row.language
                    )}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "version", String(row.version))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "version" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "version")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "version")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : ( // Apply chip styling specifically for the 'version' column
                        <Chip label={String(row.version)} sx={getChipColor(String(row.version))} size="small" />
                    )}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "state_code", String(row.state_code))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "state_code" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "state_code")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "state_code")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : (
                      row.state_code
                    )}
                  </TableCell>
                  <TableCell
                      onClick={() =>
                        handleEditClick(row.id, "created_date", String(row.created_date))
                      }
                      sx={{ borderRight: '1px solid #e0e0e0' }}
                  >
                    {editingCell?.id === row.id &&
                    editingCell?.field === "created_date" ? (
                      <TextField
                        value={editedValue}
                        onChange={handleInputChange}
                        onBlur={() => handleSaveEdit(row.id, "created_date")}
                        onKeyDown={(e) =>
                          handleKeyDown(e, row.id, "created_date")
                        }
                        autoFocus
                        fullWidth
                        variant="outlined"
                        size="small"
                      />
                    ) : (
                        <span>{new Date(String(row.created_date)).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })}</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {loading && data.length > 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  Loading more data...
                </TableCell>
              </TableRow>
            )}
            {error && data.length > 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center" style={{ color: "red" }}>
                  Error loading more data: {error}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', borderTop: '1px solid #e0e0e0', backgroundColor: '#f5f5f5' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <IconButton size="small" onClick={handleAddRow} sx={{ color: '#424242' }}>
            <AddIcon fontSize="small" />
          </IconButton>
          <Typography variant="body2" sx={{ color: '#424242' }}>New row</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Button variant="text" size="small" sx={{ textTransform: 'none', color: '#212121', fontWeight: 'bold', backgroundColor: '#e0e0e0', '&:hover': { backgroundColor: '#d0d0d0' } }}>
            Sheet 1
          </Button>
          <Button variant="text" size="small" sx={{ textTransform: 'none', color: '#757575', '&:hover': { backgroundColor: '#e0e0e0' } }}>
            Sheet 2
          </Button>
        </Box>
      </Box>
      </div>
  );
}

export default App;
