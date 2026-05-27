import Box from "@mui/material/Box";
import React, { useEffect, useState } from "react";
import "../styles/charging.css";
import Typography from "@mui/material/Typography";
import TableContainer from "@mui/material/TableContainer";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import Paper from "@mui/material/Paper";

import {
  Button,
  TablePagination,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useGetChargingQuery, useSyncChargingMutation } from "../redux/api";
import { toast } from "sonner";
import NoDataFound from "./NoDataFound";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import TrailLoading from "../components/TrailLoading";

const extractChargingRows = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.data?.data)) {
    return payload.data.data;
  }

  return [];
};

const formatDateOnly = (dateValue) => {
  if (!dateValue) return "-";

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const Charging = () => {
  const totalColumns = 11;
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [syncedChargingData, setSyncedChargingData] = useState([]);
  const [tabValue, setTabValue] = useState(0);

  const status = tabValue === 0 ? "active" : "inactive";

  const { data, error, isError, isLoading, isFetching, refetch } =
    useGetChargingQuery(
      {
        page: page,
        per_page: rowsPerPage,
        search: searchQuery,
        status,
      },
      { refetchOnMountOrArgChange: true },
    );

  const [syncCharging, { isLoading: isSyncing }] = useSyncChargingMutation();

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  //functions
  const onPageNumberChange = (_, value) => {
    setPage(value + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(1);
  };

  const handleTabChange = (_, newValue) => {
    setTabValue(newValue);
    setSyncedChargingData([]);
    setPage(1);
  };

  const handleSyncCharging = async () => {
    try {
      const response = await syncCharging({
        page: 1,
        per_page: rowsPerPage,
        status,
      }).unwrap();

      const syncedData = extractChargingRows(response);
      setSyncedChargingData(syncedData);

      toast.success(
        response?.message || "Charging data synchronized successfully.",
      );

      setPage(1);
      refetch();
    } catch (error) {
      toast.error(
        error?.data?.message || "Failed to synchronize charging data.",
      );
    }
  };

  const chargingPayload = data?.data ?? data;
  const chargingListFromGet = extractChargingRows(chargingPayload);

  const hasSyncedData = syncedChargingData.length > 0;

  const chargingList = hasSyncedData ? syncedChargingData : chargingListFromGet;

  const isServerPaginated =
    !hasSyncedData &&
    !Array.isArray(chargingPayload) &&
    typeof chargingPayload?.current_page === "number";

  const startIndex = (page - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  const searchedChargingList = hasSyncedData
    ? chargingList.filter((charging) => {
        const keyword = searchInput.trim().toLowerCase();

        if (!keyword) return true;

        return [
          charging?.id,
          charging?.code,
          charging?.name,
          charging?.company_id,
          charging?.company_code,
          charging?.company_name,
          charging?.business_unit_id,
          charging?.business_unit_code,
          charging?.business_unit_name,
          charging?.department_id,
          charging?.department_code,
          charging?.department_name,
          charging?.unit_id,
          charging?.unit_code,
          charging?.unit_name,
          charging?.sub_unit_id,
          charging?.sub_unit_code,
          charging?.sub_unit_name,
          charging?.location_id,
          charging?.location_code,
          charging?.location_name,
          charging?.created_at,
          charging?.updated_at,
          charging?.deleted_at,
        ]
          .map((field) => String(field ?? "").toLowerCase())
          .some((value) => value.includes(keyword));
      })
    : chargingList;

  const tabFilteredChargingList = hasSyncedData
    ? searchedChargingList.filter((charging) =>
        status === "inactive"
          ? Boolean(charging?.deleted_at)
          : !charging?.deleted_at,
      )
    : searchedChargingList;

  const displayedChargingList = isServerPaginated
    ? tabFilteredChargingList
    : tabFilteredChargingList.slice(startIndex, endIndex);
  const noDataMessage =
    error?.data?.errors?.[0]?.detail ||
    error?.data?.message ||
    "No Charging Found";

  const isNoDataState =
    !isLoading &&
    !isFetching &&
    (isError || displayedChargingList.length === 0);
  const totalChargingCount = isNoDataState
    ? 0
    : isServerPaginated
      ? chargingPayload?.total || 0
      : tabFilteredChargingList.length;

  return (
    <Box className="charging-container">
      {/* Header */}
      <Box className="charging-header">
        <Box>
          <Typography className="charging-title">Charging</Typography>
        </Box>
      </Box>

      {/* Search Bar and Sync */}
      <Box className="charging-search-tabs-container">
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          className="charging-tabs"
        >
          <Tab label="ACTIVE" />
          <Tab label="INACTIVE" />
        </Tabs>

        <Box className="charging-search-controls">
          <Button
            className="charging-sync-button"
            onClick={handleSyncCharging}
            variant="contained"
            disabled={isSyncing}
            startIcon={
              <AutorenewOutlinedIcon
                className={`charging-sync-icon${isSyncing ? " spinning" : ""}`}
              />
            }
          >
            {isSyncing ? "Syncing..." : "Sync"}
          </Button>
          <TextField
            className="charging-search"
            placeholder="Search charging..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Box>

      {/* Table */}
      <Box className="charging-table-container">
        <Box className="charging-table-wrapper">
          <TableContainer component={Paper} className="charging-table-scroll">
            <Table className="charging-table" aria-label="simple table">
              <TableHead className="table-head">
                <TableRow>
                  <TableCell align="left">ID</TableCell>
                  <TableCell align="left">CODE</TableCell>
                  <TableCell align="left">NAME</TableCell>
                  <TableCell align="left">COMPANY</TableCell>
                  <TableCell align="left">BUSINESS UNIT</TableCell>
                  <TableCell align="left">DEPARTMENT</TableCell>
                  <TableCell align="left">UNIT</TableCell>
                  <TableCell align="left">SUB UNIT</TableCell>
                  <TableCell align="left">LOCATION</TableCell>
                  <TableCell align="left">DATE CREATED</TableCell>
                  <TableCell align="left">DATE UPDATED</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow>
                    <TableCell
                      colSpan={totalColumns}
                      className="charging-loading-cell"
                    >
                      <TrailLoading size={90} />
                    </TableCell>
                  </TableRow>
                ) : displayedChargingList.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={totalColumns}
                      className="charging-loading-cell"
                    >
                      <Box>
                        <NoDataFound />
                        <Typography className="no-data-validation-text">
                          {noDataMessage}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayedChargingList.map((charging) => (
                    <TableRow key={charging.id} className="charging-table-row">
                      <TableCell align="left" className="charging-cell-nowrap">
                        {charging.id ?? "-"}
                      </TableCell>
                      <TableCell align="left" className="charging-cell-nowrap">
                        {charging.code || "-"}
                      </TableCell>
                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.name || "-"}
                        </Box>
                      </TableCell>
                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.company_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.company_name || "-"}
                        </Box>
                      </TableCell>

                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.business_unit_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.business_unit_name || "-"}
                        </Box>
                      </TableCell>

                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.department_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.department_name || "-"}
                        </Box>
                      </TableCell>

                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.unit_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.unit_name || "-"}
                        </Box>
                      </TableCell>

                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.sub_unit_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.sub_unit_name || "-"}
                        </Box>
                      </TableCell>

                      <TableCell
                        align="left"
                        className="charging-cell-truncate"
                        title={charging.location_name || "-"}
                      >
                        <Box className="charging-two-line">
                          {charging.location_name || "-"}
                        </Box>
                      </TableCell>
                      <TableCell align="left" className="charging-cell-nowrap">
                        {formatDateOnly(charging.created_at)}
                      </TableCell>
                      <TableCell align="left" className="charging-cell-nowrap">
                        {formatDateOnly(charging.updated_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <Box className="charging-pagination-container">
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalChargingCount}
              page={
                isServerPaginated
                  ? (chargingPayload?.current_page || 1) - 1
                  : page - 1
              }
              rowsPerPage={
                isServerPaginated
                  ? chargingPayload?.per_page || rowsPerPage
                  : rowsPerPage
              }
              onPageChange={onPageNumberChange}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Charging;
