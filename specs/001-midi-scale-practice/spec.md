# Feature Specification: MIDI Scale Practice

**Feature Branch**: `001-midi-scale-practice`
**Created**: 2026-04-13
**Status**: Draft
**Input**: User description: "Build an application which connects to a midi keyboard and helps users to practice piano scales. Users should be able to select a scale, set a tempo and playalong to the metronome, getting visual feedback on their playing and only progressing as they play the correct next note."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Connect Keyboard and Start Practicing (Priority: P1)

A learner connects their MIDI keyboard to their computer, opens the application, and sees their keyboard is detected. They select a scale (e.g., C Major), set a tempo of 60 BPM, and begin a practice session. As the metronome plays, a visual display highlights the next expected note. When the user plays the correct note, the display advances to highlight the next note in the scale. When the user plays an incorrect note, the display shows an error indication and waits for the correct note before advancing.

**Why this priority**: This is the core experience of the application — without this flow working, nothing else provides value. It represents the minimum viable product.

**Independent Test**: Can be fully tested by launching the app with a connected MIDI keyboard, selecting C Major at 60 BPM, and verifying the note-by-note progression and visual feedback respond correctly.

**Acceptance Scenarios**:

1. **Given** a MIDI keyboard is connected and detected, **When** the user selects a scale and presses Start, **Then** the metronome begins and the first note of the scale is highlighted as the target
2. **Given** the user is in an active practice session, **When** they play the correct next note, **Then** the display advances to highlight the next note in the scale
3. **Given** the user is in an active practice session, **When** they play an incorrect note, **Then** a visual error indicator appears and the display does not advance until the correct note is played
4. **Given** the user reaches the final note of the scale, **When** they play it correctly, **Then** the session completes or loops back to the first note (ascending/descending cycle)

---

### User Story 2 - Select Scale and Configure Tempo (Priority: P2)

Before starting a session, a learner browses the available scales, selects the one they want to practice, and sets their preferred tempo. They can adjust the tempo up or down before starting.

**Why this priority**: Without scale selection and tempo configuration, the app cannot be personalised to the learner's current study focus or skill level.

**Independent Test**: Can be tested without a MIDI keyboard by verifying the scale browser, scale selection, and tempo controls all function correctly in the pre-session setup screen.

**Acceptance Scenarios**:

1. **Given** the user is on the setup screen, **When** they open the scale selector, **Then** a list of available scales is displayed, organized by type
2. **Given** the user selects a scale, **When** the selection is confirmed, **Then** the scale name and its notes are displayed
3. **Given** the user adjusts the tempo, **When** they enter or adjust a BPM value (within a supported range), **Then** the tempo is saved and the metronome will use it when the session starts
4. **Given** the user attempts to start a session with no scale selected, **When** they press Start, **Then** an instructive message prompts them to select a scale first

---

### User Story 3 - Visual Feedback During Practice (Priority: P3)

During a practice session, the learner can see at a glance: which note they need to play next, whether their last note was correct or incorrect, and how far through the scale they are.

**Why this priority**: Visual feedback is a differentiating feature that makes the app educationally effective, but its richness can be iterated upon after core playback works.

**Independent Test**: Can be verified by simulating MIDI note events and checking that the on-screen display correctly reflects correct/incorrect states, current position in the scale, and progress indicators.

**Acceptance Scenarios**:

1. **Given** an active practice session, **When** the user views the screen, **Then** the current target note is clearly highlighted in the scale display
2. **Given** the user plays the correct note, **When** the note is detected, **Then** a positive visual indication appears (e.g., green highlight) before advancing to the next note
3. **Given** the user plays an incorrect note, **When** the note is detected, **Then** a negative visual indication appears (e.g., red highlight) and the expected note remains highlighted
4. **Given** an active session, **When** the user views the progress area, **Then** they can see how many notes they have completed out of the total for the current scale pass

---

### User Story 4 - MIDI Keyboard Detection and Status (Priority: P4)

When the user opens the application, the app automatically scans for connected MIDI keyboards and displays their connection status. If no keyboard is detected, the user is given clear instructions on what to do.

**Why this priority**: Reliable device detection underpins all other flows; however, it can be addressed as a distinct concern from the core practice flow.

**Independent Test**: Can be tested by connecting and disconnecting MIDI devices while the app is open and observing whether the connection status updates correctly.

**Acceptance Scenarios**:

1. **Given** a MIDI keyboard is connected before the app opens, **When** the app launches, **Then** the keyboard is detected and shown as connected
2. **Given** no MIDI keyboard is connected, **When** the app launches, **Then** a message is shown indicating no device is found and providing guidance
3. **Given** a MIDI keyboard is connected while the app is open, **When** the device is plugged in, **Then** the app detects it and updates the connection status without requiring a restart

---

### Edge Cases

- What happens when the MIDI keyboard is disconnected during an active practice session?
- How does the system handle a user playing multiple notes simultaneously (chords) when a single-note response is expected?
- What happens if the user sets an extremely fast tempo (e.g., 300 BPM) that makes it humanly impossible to keep up?
- How does the system handle a scale that spans more than one octave — does it expect the user to play the full multi-octave run?
- What happens when the user pauses mid-session and then resumes?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The application MUST detect connected MIDI keyboard devices and display their connection status
- **FR-002**: The application MUST allow users to select a scale from a predefined library of scales
- **FR-003**: The application MUST allow users to set a practice tempo in beats per minute (BPM) before starting a session
- **FR-004**: The application MUST play a metronome beat at the configured tempo during an active practice session
- **FR-005**: During a practice session, the application MUST display the next expected note to the user
- **FR-006**: The application MUST detect incoming notes from the connected MIDI keyboard in real time
- **FR-007**: When the user plays the correct next note, the application MUST advance the display to show the following note in the scale
- **FR-008**: When the user plays an incorrect note, the application MUST show a visual error indicator and NOT advance to the next note until the correct note is played
- **FR-009**: The application MUST provide a clear visual distinction between the "correct note played" state and the "incorrect note played" state
- **FR-010**: The application MUST display the user's progress through the current scale (e.g., note 3 of 8)
- **FR-011**: The application MUST handle the case where no MIDI keyboard is connected by displaying an appropriate message and preventing session start
- **FR-012**: The application MUST allow users to stop or exit an active practice session at any time
- **FR-013**: The scale library MUST include all 12 major scales and all 12 natural minor scales (24 scales total); additional scale types are out of scope for v1

### Key Entities

- **Scale**: A named sequence of musical notes (e.g., "C Major") with a defined root note, mode/type, and ordered list of pitches
- **Practice Session**: A single run of scale practice with a configured scale, tempo, and progression state (current note index, correct/incorrect counts)
- **MIDI Device**: A hardware input device that sends note-on and note-off events; identified by name and connection status
- **Note Event**: A single note input from the MIDI keyboard, carrying pitch (note name and octave) and velocity information
- **Tempo**: A numeric beats-per-minute value controlling the metronome speed during a session

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can connect a MIDI keyboard, select a scale, set a tempo, and begin practicing within 60 seconds of opening the application
- **SC-002**: The application detects and responds to MIDI note input within 50 milliseconds, ensuring real-time feedback that feels instantaneous to the user
- **SC-003**: Visual feedback (correct/incorrect) is displayed within one beat of the note being played, so the user always knows the result before the next beat arrives
- **SC-004**: 90% of first-time users can identify which note to play next without external instruction, based on the on-screen display alone
- **SC-005**: The application correctly identifies correct and incorrect notes with 100% accuracy (no false positives or false negatives in note detection)
- **SC-006**: Users report that practicing with the app is more effective than practicing without real-time feedback, as measured by qualitative observation and user feedback; no session data persistence is required to validate this criterion

## Assumptions

- Users own or have access to a USB or MIDI-compatible keyboard that can connect to the computer running the application
- The application is a single-user tool — no account creation, login, or shared access is required
- Practice sessions are single-handed (right hand ascending the scale) for the initial version; two-handed or descending-first patterns are out of scope for v1
- The application does not need to save practice history between sessions for v1 — each session starts fresh
- The metronome provides a consistent rhythmic reference only; the application checks pitch correctness only and waits indefinitely for the correct note regardless of when it is played relative to the beat
- The scale is played ascending (root to octave) in the initial version; support for descending or ascending-then-descending patterns may be added later
- Octave range is assumed to be one octave per pass (8 notes for major/minor scales)
- The application targets desktop use; mobile or tablet support is out of scope for v1
