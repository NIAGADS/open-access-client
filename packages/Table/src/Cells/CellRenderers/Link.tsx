import React, { useId, useState } from "react";
import { _get, _isNull } from "@niagads/common";

import { DEFAULT_VISIBLE_LIST_ITEMS } from "../../config";
import { HelpIconWrapper } from "@niagads/ui";
import { Text } from "./BasicText";
import { TextRenderer } from "./types";
import styles from "./cell.module.css";

export type LinkTarget = "_blank" | "_self" | "_parent" | "_top";

const _renderLink = (displayText: string, url: string, props: any) => {
    const target: LinkTarget = _get("target", props, "_blank");
    const customClassName = _get("className", props);
    const className = [styles["link"], customClassName].filter(Boolean).join(" ");
    const style = _get("style", props);
    return (
        <a className={className} style={style} href={url} target={target}>
            {displayText}
        </a>
    );
};

export const LinkList = <T,>({ props }: TextRenderer<T>) => {
    const id = useId();
    const [isExpanded, setIsExpanded] = useState(false);
    const items = _get("items", props);
    if (items) {
        const remainingItemCount = items.length - DEFAULT_VISIBLE_LIST_ITEMS;
        const visibleItems = isExpanded ? items : items.slice(0, DEFAULT_VISIBLE_LIST_ITEMS);
        return (
            <div className={styles["truncated-text"]}>
                {visibleItems.map((iProps: any, index: number) => (
                    <React.Fragment key={`item-${id}-${index}`}>
                        <Link props={iProps} />
                        {index < visibleItems.length - 1 ? " · " : ""}
                    </React.Fragment>
                ))}
                {remainingItemCount > 0 && (
                    <>
                        {" "}
                        <a className={`text-xs ${styles["more-toggle"]}`} onClick={() => setIsExpanded(!isExpanded)}>
                            {isExpanded ? "Show Less" : `+${remainingItemCount} more`}
                        </a>
                    </>
                )}
            </div>
        );
    }
    return <Text props={{ value: null }} />;
};

export const Link = <T,>({ props }: TextRenderer<T>) => {
    let url: string = _get("url", props);
    const value: string = _get("value", props);

    if (_isNull(url)) {
        if (value && value.startsWith("http")) {
            url = value;
        } else {
            // render as text
            return <Text props={props} />;
        }
    }

    const component = _renderLink(value ? value : url, url, props);
    const info = _get("info", props);
    if (info) {
        return (
            <HelpIconWrapper message={info} variant={"question"}>
                {component}
            </HelpIconWrapper>
        );
    }

    return component;
};
