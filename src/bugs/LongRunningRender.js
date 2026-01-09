import React, { useCallback, useEffect, useState, memo, startTransition } from "react";
import { Box, Button, Heading, Text } from "grommet";

import Template from "./BugPageTemplate";
import { expect, useBugTest } from "./tests";

const Bug = () => (
  <Template bug={bug}>
    <LovableLadybug />
  </Template>
);

const LovableLadybug = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [canCatch, setCanCatch] = useState(false);
  const [reviewsVisible, setReviewsVisible] = useState(false);

  const onTabChange = (idx) => {
    if (idx === 1) setCanCatch(true);
    setTabIndex(idx);

    if (idx === 1) {
      // defer heavy work so state updates happen immediately
      startTransition(() => {
        setReviewsVisible(true);
      });
    } else {
      setReviewsVisible(false);
    }
  };

  const onReviewsRender = useCallback(() => {
    setCanCatch(false);
  }, []);

  useBugTest("should be able to catch while loading reviews", ({ findByTestId }) => {
    expect(canCatch).to.be.true;
    expect(findByTestId("reviews")).not.to.exist;
  });

  return (
    <>
      <Heading level={3}>{bug.name}</Heading>
      <Price price={bug.price} />
      <Box gap="small" direction="row" alignSelf="center" margin="medium">
        <Button primary={tabIndex === 0} label="Details" onClick={() => onTabChange(0)} />
        <Button primary={tabIndex === 1} label="Reviews" onClick={() => onTabChange(1)} />
      </Box>

      {tabIndex === 0 && <TabDetails />}
      {tabIndex === 1 && reviewsVisible && <TabReviews onRender={onReviewsRender} />}
    </>
  );
};

function Price({ price }) {
  return <Text size="large" weight="bold">{price}</Text>;
}

function TabDetails() {
  return <Text>{bug.subtitle}</Text>;
}

const TabReviews = memo(function TabReviews({ onRender }) {
  useEffect(() => {
    onRender();
  }, [onRender]);

  const reviews = [];
  for (let i = 0; i < 500; i++) {
    reviews.push(<SlowReview key={i} index={i} />);
  }

  return <Box data-test="reviews">{reviews}</Box>;
});

function SlowReview({ index }) {
  const startTime = performance.now();
  while (performance.now() - startTime < 2) {
    // simulate slow computation
  }
  return <Text>Some review text {index}</Text>;
}

export const bug = {
  title: "Long-Running Render",
  subtitle:
    "this lovable ladybug doesn't let you schedule state updates during a long render",
  name: "Lovable Ladybug",
  price: "$67.99",
  route: "/bug/long",
  component: Bug,
};

export default Bug;
