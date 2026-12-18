import { Route, Routes } from "react-router-dom";
import type { Workout } from "./types";
import { AppLayout } from "./components/AppLayout";
import { HomePage } from "./pages/HomePage";
import { ProfilePage } from "./pages/ProfilePage";
import { WorkoutsPage } from "./pages/WorkoutsPage";

interface AppRoutesProps {
  workout: Workout;
  additionalWorkouts: Workout[];
  loadError: string | null;
  onAddExercise: (name: string) => void;
}

export function AppRoutes({ workout, additionalWorkouts, loadError, onAddExercise }: AppRoutesProps) {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage workout={workout} additionalWorkouts={additionalWorkouts} />} />
        <Route
          path="workouts"
          element={(
            <WorkoutsPage
              workout={workout}
              additionalWorkouts={additionalWorkouts}
              loadError={loadError}
              onAddExercise={onAddExercise}
            />
          )}
        />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}
