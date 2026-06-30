import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import VideoTrimmer from "./video-trimmer/VideoTrimmer";
import SubtitleEditor from "./subtitle-editor/SubtitleEditor";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/video-trimmer" element={<VideoTrimmer />} />
        <Route path="/subtitle-editor" element={<SubtitleEditor />} />
      </Routes>
    </BrowserRouter>
  );
}
