def build_package_content(name: str, description: str) -> str:
    return (
        f"Package: {name}\n"
        f"Description: {description}"
    ).strip()


def build_itinerary_content(description: str) -> str:
    return description.strip()