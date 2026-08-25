import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type {
  AvatarCategory,
  AvatarConfig,
  AvatarOption,
} from "../../types/avatar";
import Avatar from "./Avatar";
import {
  bottomOptions,
  faceOptions,
  hairOptions,
  itemOptions,
  skinOptions,
  topOptions,
} from "./avatarOptions";
import "./AvatarEditor.css";

type AvatarEditorProps = {
  avatar: AvatarConfig;
  onClose: () => void;
  onSave: (avatar: AvatarConfig) => void | Promise<void>;
};

const categories: {
  id: AvatarCategory;
  label: string;
}[] = [
  { id: "hair", label: "Hair" },
  { id: "face", label: "Face" },
  { id: "top", label: "Top" },
  { id: "bottom", label: "Bottom" },
  { id: "item", label: "Item" },
];

export default function AvatarEditor({avatar, onClose, onSave}: AvatarEditorProps) {
  const [draftAvatar, setDraftAvatar] = useState<AvatarConfig>(avatar);
  const [activeCategory, setActiveCategory] = useState<AvatarCategory>("hair");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function selectOption(id: string) {
    setDraftAvatar((current) => {
      switch (activeCategory) {
        case "hair":
          return {
            ...current,
            hairId: id,
          };

        case "face":
          return {
            ...current,
            faceId: id,
          };

        case "top":
          return {
            ...current,
            topId: id,
          };

        case "bottom":
          return {
            ...current,
            bottomId: id,
          };

        case "item":
          return {
            ...current,
            itemId: id,
          };

        default:
          return current;
      }
    });
  }

  function getCurrentOptions(): AvatarOption[] {
    switch (activeCategory) {
      case "hair":
        return hairOptions.map((hair) => ({
          id: hair.id,
          label: hair.label,
          image: hair.frontImage ?? hair.backImage,
        }));

      case "face":
        return faceOptions;

      case "top":
        return topOptions;

      case "bottom":
        return bottomOptions;

      case "item":
        return itemOptions;

      default:
        return [];
    }
  }

  function getSelectedId(): string | null {
    switch (activeCategory) {
      case "hair":
        return draftAvatar.hairId;

      case "face":
        return draftAvatar.faceId;

      case "top":
        return draftAvatar.topId;

      case "bottom":
        return draftAvatar.bottomId;

      case "item":
        return draftAvatar.itemId;

      default:
        return null;
    }
  }

  return createPortal(
    <div
      className="avatar-editor-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="avatar-editor-modal dpmn-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-editor-title"
      >
        <div className="avatar-editor-header">
          <div>
            <h2 id="avatar-editor-title">Edit Avatar</h2>
            <p className="dpmn-supporting-text">
              Personalize your avatar!
            </p>
          </div>

          <button
            type="button"
            className="avatar-editor-close"
            onClick={onClose}
            aria-label="Close avatar editor"
          >
            ×
          </button>
        </div>

        <div className="avatar-editor-content">
          <div className="avatar-editor-preview">
            <Avatar avatar={draftAvatar} />
          </div>

          <div className="avatar-editor-customization">
            <div
              className="avatar-editor-tabs"
              role="tablist"
              aria-label="Avatar categories"
            >
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`avatar-editor-tab ${
                    activeCategory === category.id
                      ? "avatar-editor-tab-active"
                      : ""
                  }`}
                  onClick={() =>
                    setActiveCategory(category.id)
                  }
                >
                  {category.label}
                </button>
              ))}
            </div>

            <div className="avatar-editor-options">
                {getCurrentOptions().map((option) => {
                const isSelected = getSelectedId() === option.id;

                const hair =
                    activeCategory === "hair"
                    ? hairOptions.find((hairOption) => hairOption.id === option.id)
                    : null;

                return (
                    <button
                    key={option.id}
                    type="button"
                    className={`avatar-option avatar-option-${activeCategory} ${
                        isSelected ? "avatar-option-selected" : ""
                    }`}
                    onClick={() => selectOption(option.id)}
                    aria-label={option.label}
                    aria-pressed={isSelected}
                    >
                    {hair ? (
                        <div className="avatar-hair-thumbnail">
                        <img src={hair.backImage} alt="" draggable={false}/>
                        {hair.frontImage && (
                            <img src={hair.frontImage} alt="" draggable={false}/>
                        )}
                        </div>
                    ) : (
                        <img
                        src={option.image}
                        alt=""
                        draggable={false}
                        />
                    )}
                    </button>
                );
                })}
            </div>

            {activeCategory === "hair" && (
              <button
                type="button"
                className={`avatar-remove-item ${
                  draftAvatar.hairId === null
                    ? "avatar-remove-item-selected"
                    : ""
                }`}
                onClick={() =>
                  setDraftAvatar((current) => ({
                    ...current,
                    hairId: null,
                  }))
                }
              >
                No hair
              </button>
            )}

            {activeCategory === "item" && (
              <button
                type="button"
                className={`avatar-remove-item ${
                  draftAvatar.itemId === null
                    ? "avatar-remove-item-selected"
                    : ""
                }`}
                onClick={() =>
                  setDraftAvatar((current) => ({
                    ...current,
                    itemId: null,
                  }))
                }
              >
                No item
              </button>
            )}

            <div className="avatar-skin-section">
              <span className="avatar-skin-label">
                Skin:
              </span>

              <div className="avatar-skin-options">
                {skinOptions.map((skin) => {
                  const isSelected =
                    draftAvatar.skinId === skin.id;

                  return (
                    <button
                      key={skin.id}
                      type="button"
                      className={`avatar-skin-option ${
                        isSelected
                          ? "avatar-skin-option-selected"
                          : ""
                      }`}
                      style={{
                        backgroundColor: skin.color,
                      }}
                      onClick={() =>
                        setDraftAvatar((current) => ({
                          ...current,
                          skinId: skin.id,
                        }))
                      }
                      aria-label={skin.label}
                      aria-pressed={isSelected}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="avatar-editor-footer">
          <button
            type="button"
            className="dpmn-button dpmn-button-secondary"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="dpmn-button dpmn-button-violet"
            onClick={() => onSave(draftAvatar)}
          >
            Save Avatar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}