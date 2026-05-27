import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  FormGroup,
} from "@mui/material";


const ViewQuestions = ({ questions }) => {
  return (
    <Box maxWidth="700px" mx="auto" p={3}>
      {questions.map((q) => (
        <Card key={q.question_no} sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} mb={2}>
              {q.question_no}. {q.question}
            </Typography>

            {/* TEXTAREA */}
            {q.type === "textarea" && (
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Type your answer here..."
                variant="outlined"
              />
            )}

            {/* CHECKBOX */}
            {q.type === "checkbox" && (
              <FormGroup>
                {q.options?.map((option, index) => (
                  <FormControlLabel
                    key={index}
                    control={<Checkbox />}
                    label={option}
                  />
                ))}
              </FormGroup>
            )}
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default ViewQuestions;
