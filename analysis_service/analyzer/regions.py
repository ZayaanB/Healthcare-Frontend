from __future__ import annotations

from .schemas import RoomCandidateModel, RectModel


def build_room_candidates(bounds: tuple[int, int, int, int]) -> list[RoomCandidateModel]:
    x, y, width, height = bounds
    effective_width = width * 0.82
    common_x = x + effective_width * 0.24
    common_y = y + height * 0.28
    common_w = effective_width * 0.5
    common_h = height * 0.4
    rooms: list[RoomCandidateModel] = [
        RoomCandidateModel(
            id="common-area",
            name="Common Area",
            parsedLabel="Common Area",
            labelSource="heuristic",
            confidence=0.84,
            rect=RectModel(x=common_x, y=common_y, width=common_w, height=common_h),
        ),
        RoomCandidateModel(
            id="dining-room",
            name="Dining Room",
            parsedLabel="Dining Room",
            labelSource="heuristic",
            confidence=0.8,
            rect=RectModel(x=common_x + common_w * 0.32, y=common_y + common_h * 0.16, width=common_w * 0.18, height=common_h * 0.28),
        ),
        RoomCandidateModel(
            id="kitchen",
            name="Kitchen",
            parsedLabel="Kitchen",
            labelSource="heuristic",
            confidence=0.78,
            rect=RectModel(x=common_x + common_w * 0.66, y=common_y + common_h * 0.2, width=common_w * 0.16, height=common_h * 0.22),
        ),
    ]

    for index in range(3):
        rooms.append(
            RoomCandidateModel(
                id=f"resident-top-{index+1}",
                name=f"Room {101 + index}",
                parsedLabel=f"Room {101 + index}",
                labelSource="heuristic",
                confidence=0.76,
                rect=RectModel(
                    x=x + 8 + index * (effective_width * 0.17),
                    y=y + height * 0.06,
                    width=effective_width * 0.16,
                    height=height * 0.18,
                ),
            )
        )

    for index in range(2):
        rooms.append(
            RoomCandidateModel(
                id=f"resident-left-{index+1}",
                name=f"Room {201 + index}",
                parsedLabel=f"Room {201 + index}",
                labelSource="heuristic",
                confidence=0.74,
                rect=RectModel(
                    x=x,
                    y=y + height * (0.24 + index * 0.22),
                    width=effective_width * 0.16,
                    height=height * 0.18,
                ),
            )
        )

    for index in range(3):
        rooms.append(
            RoomCandidateModel(
                id=f"resident-bottom-{index+1}",
                name=f"Room {301 + index}",
                parsedLabel=f"Room {301 + index}",
                labelSource="heuristic",
                confidence=0.74,
                rect=RectModel(
                    x=x + effective_width * (0.44 + index * 0.16),
                    y=y + height * 0.74,
                    width=effective_width * 0.14,
                    height=height * 0.18,
                ),
            )
        )

    return rooms
