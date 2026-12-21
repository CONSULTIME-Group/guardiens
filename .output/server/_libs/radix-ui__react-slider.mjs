import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "./react.mjs";
import { t as require_jsx_runtime } from "./react2.mjs";
import { i as useComposedRefs } from "./@radix-ui/react-accordion~router-PbP2BJgw~stats-DcThtsxU~verifications-A6EVgO-F~users~n4dthjs3+[...].mjs";
import { n as composeEventHandlers, t as useControllableState } from "./@radix-ui/react-accordion~AfterPaintExtras-BYu00GsC~TestBadgesLongLabels-CcEk-Imd~toa~cllbihmd+[...].mjs";
import { t as createContextScope } from "./radix-ui__react-context.mjs";
import { n as useLayoutEffect2 } from "./@radix-ui/react-accordion~AfterPaintExtras-BYu00GsC~TestBadgesLongLabels-CcEk-Imd~toa~kipvhupu+[...].mjs";
import { t as createCollection } from "./radix-ui__react-collection.mjs";
import { t as useDirection } from "./radix-ui__react-direction.mjs";
import { t as Primitive } from "./radix-ui__react-primitive.mjs";
import { t as useSize } from "./radix-ui__react-use-size.mjs";
import { g as clamp } from "./@radix-ui/react-select~SortieDetail-CP_eixrn~SmallMissionDetail-CZyvOKpz~SitterSitVie~cam1yy5b+[...].mjs";
//#region node_modules/@radix-ui/react-slider/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var Orientation = {
	Vertical: "vertical",
	Horizontal: "horizontal"
};
var Direction = {
	LTR: "ltr",
	RTL: "rtl"
};
var PAGE_KEYS = ["PageUp", "PageDown"];
var ARROW_KEYS = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
];
var BACK_KEYS = {
	left: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	right: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowRight"
	],
	bottom: [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	top: [
		"Home",
		"PageDown",
		"ArrowUp",
		"ArrowLeft"
	]
};
var THUMB_TRANSFORMS = {
	left: "translateX(-50%)",
	right: "translateX(50%)",
	bottom: "translateY(50%)",
	top: "translateY(-50%)"
};
var SLIDER_NAME = "Slider";
var [Collection, useCollection, createCollectionScope] = createCollection(SLIDER_NAME);
var [createSliderContext, createSliderScope] = createContextScope(SLIDER_NAME, [createCollectionScope]);
var [SliderProvider, useSliderContext] = createSliderContext(SLIDER_NAME);
var Slider = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function Slider2(props, forwardedRef) {
	const { name, min = 0, max = 100, step = 1, orientation = Orientation.Horizontal, disabled = false, minStepsBetweenThumbs = 0, preserveThumbOrder = false, defaultValue = [min], value, onValueChange = /* @__PURE__ */ __name(() => {}, "onValueChange"), onValueCommit = /* @__PURE__ */ __name(() => {}, "onValueCommit"), inverted = false, thumbAlignment = "edge-proportional", form, ...sliderProps } = props;
	const thumbRefs = import_react.useRef(/* @__PURE__ */ new Set());
	const valueIndexToChangeRef = import_react.useRef(0);
	const interactionRef = import_react.useRef(null);
	const [userRequestedValues, setUserRequestedValues] = import_react.useState(null);
	const [thumbSizes, setThumbSizes] = import_react.useState([]);
	const handleThumbSizeChange = import_react.useCallback((index, size) => {
		setThumbSizes((prevThumbSizes) => {
			const prevSize = prevThumbSizes[index];
			if (prevSize?.width === size?.width && prevSize?.height === size?.height) return prevThumbSizes;
			const nextThumbSizes = [...prevThumbSizes];
			nextThumbSizes[index] = size;
			return nextThumbSizes;
		});
	}, []);
	const [control, setControl] = import_react.useState(null);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const isCommitPendingRef = import_react.useRef(false);
	const [values = [], setValues] = useControllableState({
		prop: value,
		defaultProp: defaultValue,
		onChange: /* @__PURE__ */ __name((value2) => {
			if (interactionRef.current) [...thumbRefs.current][valueIndexToChangeRef.current]?.focus({
				preventScroll: true,
				focusVisible: interactionRef.current === "keyboard"
			});
			onValueChange(value2);
			if (isCommitPendingRef.current) {
				isCommitPendingRef.current = false;
				onValueCommit(value2);
			}
		}, "onChange")
	});
	const valuesBeforeSlideStartRef = import_react.useRef(values);
	const initialValuesRef = import_react.useRef(values);
	import_react.useEffect(() => {
		const associatedForm = form ? control?.ownerDocument.getElementById(form) : control?.closest("form");
		if (associatedForm instanceof HTMLFormElement) {
			const reset = /* @__PURE__ */ __name(() => {
				interactionRef.current = null;
				setValues(initialValuesRef.current);
			}, "reset");
			associatedForm.addEventListener("reset", reset);
			return () => associatedForm.removeEventListener("reset", reset);
		}
	}, [
		control,
		form,
		setValues
	]);
	function handleSlideStart(value2, thumbIndex) {
		updateValues(value2, thumbIndex);
	}
	__name(handleSlideStart, "handleSlideStart");
	function handleSlideMove(value2) {
		interactionRef.current = "pointer";
		updateValues(value2, valueIndexToChangeRef.current);
	}
	__name(handleSlideMove, "handleSlideMove");
	function handleSlideEnd() {
		if (String(values) !== String(valuesBeforeSlideStartRef.current)) onValueCommit(values);
	}
	__name(handleSlideEnd, "handleSlideEnd");
	function updateValues(value2, atIndex, { commit } = { commit: false }) {
		const decimalCount = Math.max(getDecimalCount(min), getDecimalCount(step));
		const snapToStep = roundValue(Math.round((value2 - min) / step) * step + min, decimalCount);
		const nextValue = clamp(snapToStep, [min, max]);
		const minStepsDistance = multiplyValues(minStepsBetweenThumbs, step);
		function getNextValues(prevValues) {
			const prev = prevValues[atIndex - 1];
			const next = prevValues[atIndex + 1];
			const constrainedValue = preserveThumbOrder ? clamp(nextValue, [prev === void 0 ? min : addValues(prev, minStepsDistance), next === void 0 ? max : addValues(next, -minStepsDistance)]) : nextValue;
			const nextValues = getNextSortedValues(prevValues, constrainedValue, atIndex);
			if (!hasMinStepsBetweenValues(nextValues, minStepsDistance)) return null;
			return {
				nextValues,
				changedIndex: preserveThumbOrder ? atIndex : clamp(atIndex, [nextValues.indexOf(constrainedValue), nextValues.lastIndexOf(constrainedValue)]),
				hasChanged: String(nextValues) !== String(prevValues)
			};
		}
		__name(getNextValues, "getNextValues");
		const requested = getNextValues(values);
		if (requested?.hasChanged) {
			setUserRequestedValues(requested.nextValues);
			isCommitPendingRef.current = commit;
		}
		setValues((prevValues = []) => {
			const next = getNextValues(prevValues);
			if (!next) return prevValues;
			valueIndexToChangeRef.current = next.changedIndex;
			return next.hasChanged ? next.nextValues : prevValues;
		});
	}
	__name(updateValues, "updateValues");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderProvider, {
		scope: props.__scopeSlider,
		name,
		disabled,
		min,
		max,
		valueIndexToChangeRef,
		thumbs: thumbRefs.current,
		values,
		orientation,
		thumbAlignment,
		thumbSizes,
		onThumbSizeChange: handleThumbSizeChange,
		form,
		userRequestedValues,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Collection.Provider, {
			scope: props.__scopeSlider,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Collection.Slot, {
				scope: props.__scopeSlider,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderOrientation, {
					"aria-disabled": disabled || void 0,
					"data-disabled": disabled ? "" : void 0,
					...sliderProps,
					ref: composedRefs,
					onPointerDown: composeEventHandlers(sliderProps.onPointerDown, () => {
						if (!disabled) {
							valuesBeforeSlideStartRef.current = values;
							interactionRef.current = "pointer";
						}
					}),
					orientation,
					min,
					max,
					inverted,
					thumbAlignment,
					onSlideStart: disabled ? void 0 : handleSlideStart,
					onSlideMove: disabled ? void 0 : handleSlideMove,
					onSlideEnd: disabled ? void 0 : handleSlideEnd,
					onHomeKeyDown: () => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							updateValues(min, valueIndexToChangeRef.current, { commit: true });
						}
					},
					onEndKeyDown: () => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							updateValues(max, valueIndexToChangeRef.current, { commit: true });
						}
					},
					onStepKeyDown: ({ event, direction: stepDirection }) => {
						if (!disabled) {
							interactionRef.current = "keyboard";
							const multiplier = PAGE_KEYS.includes(event.key) || event.shiftKey && ARROW_KEYS.includes(event.key) ? 10 : 1;
							const atIndex = valueIndexToChangeRef.current;
							const value2 = values[atIndex];
							updateValues(getNextStepValue(value2, {
								min,
								step,
								direction: stepDirection,
								multiplier
							}), atIndex, { commit: true });
						}
					}
				})
			})
		})
	});
}, "Slider"));
var [SliderOrientationProvider, useSliderOrientationContext] = createSliderContext(SLIDER_NAME, {
	startEdge: "left",
	endEdge: "right",
	size: "width",
	direction: 1
});
var SliderOrientation = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderOrientation2(props, forwardedRef) {
	const { orientation, dir, min, max, inverted, thumbAlignment, onSlideStart, onSlideMove, onSlideEnd, onStepKeyDown, ...sliderProps } = props;
	const context = useSliderContext(SLIDER_NAME, props.__scopeSlider);
	const getItems = useCollection(props.__scopeSlider);
	const sliderRef = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, sliderRef);
	const slideBoundsRef = import_react.useRef(void 0);
	const draggedThumbRef = import_react.useRef(null);
	const grabOffsetRef = import_react.useRef(0);
	const direction = useDirection(dir);
	const isHorizontal = orientation === Orientation.Horizontal;
	const [defaultStartEdge, defaultEndEdge] = isHorizontal ? ["left", "right"] : ["bottom", "top"];
	const isSlidingFromDefaultStart = isHorizontal && direction === Direction.RTL ? inverted : !inverted;
	const startEdge = isSlidingFromDefaultStart ? defaultStartEdge : defaultEndEdge;
	const endEdge = isSlidingFromDefaultStart ? defaultEndEdge : defaultStartEdge;
	const thumbTransform = THUMB_TRANSFORMS[thumbAlignment === "center" ? startEdge : defaultStartEdge];
	function getPointerPosition(event) {
		return isHorizontal ? event.clientX : event.clientY;
	}
	__name(getPointerPosition, "getPointerPosition");
	function getThumbSize(thumb) {
		return (isHorizontal ? thumb?.offsetWidth : thumb?.offsetHeight) ?? 0;
	}
	__name(getThumbSize, "getThumbSize");
	function getSlideBounds() {
		if (!slideBoundsRef.current) {
			const rect = sliderRef.current.getBoundingClientRect();
			const edgePositions = {
				left: rect.left,
				right: rect.left + rect.width,
				top: rect.top,
				bottom: rect.top + rect.height
			};
			slideBoundsRef.current = {
				startPosition: edgePositions[startEdge],
				endPosition: edgePositions[endEdge]
			};
		}
		return slideBoundsRef.current;
	}
	__name(getSlideBounds, "getSlideBounds");
	function getValueFromPointer(pointerPosition, thumb) {
		const thumbTravel = getThumbTravel(getSlideBounds(), getThumbSize(thumb), thumbAlignment);
		const thumbCenter = pointerPosition - grabOffsetRef.current;
		return linearScale(thumbTravel.pointer, [min, max])(thumbCenter);
	}
	__name(getValueFromPointer, "getValueFromPointer");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderOrientationProvider, {
		scope: props.__scopeSlider,
		startEdge,
		endEdge,
		direction: isSlidingFromDefaultStart ? 1 : -1,
		size: isHorizontal ? "width" : "height",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderImpl, {
			dir: isHorizontal ? direction : dir,
			"data-orientation": orientation,
			...sliderProps,
			ref: composedRefs,
			style: {
				touchAction: context.disabled ? void 0 : "none",
				...sliderProps.style,
				"--radix-slider-thumb-transform": thumbTransform
			},
			onThumbPointerDown: (event, thumb) => {
				const thumbIndex = getItems().findIndex((item) => item.ref.current === thumb);
				draggedThumbRef.current = thumb;
				grabOffsetRef.current = getGrabOffset(getPointerPosition(event), context.values[thumbIndex], {
					slideBounds: getSlideBounds(),
					thumbSize: getThumbSize(thumb),
					min,
					max,
					thumbAlignment
				});
			},
			onSlideStart: (event) => {
				const pointerPosition = getPointerPosition(event);
				const thumbs = getItems().map((item) => item.ref.current);
				const thumbIndex = getClosestThumbIndex(pointerPosition, context.values, {
					slideBounds: getSlideBounds(),
					thumbSizes: thumbs.map(getThumbSize),
					min,
					max,
					thumbAlignment
				});
				draggedThumbRef.current = thumbs[thumbIndex] ?? null;
				grabOffsetRef.current = 0;
				const value = getValueFromPointer(pointerPosition, draggedThumbRef.current);
				onSlideStart?.(value, thumbIndex);
			},
			onSlideMove: (event) => {
				const value = getValueFromPointer(getPointerPosition(event), draggedThumbRef.current);
				onSlideMove?.(value);
			},
			onSlideEnd: () => {
				slideBoundsRef.current = void 0;
				draggedThumbRef.current = null;
				grabOffsetRef.current = 0;
				onSlideEnd?.();
			},
			onStepKeyDown: (event) => {
				const isBackKey = BACK_KEYS[startEdge].includes(event.key);
				onStepKeyDown?.({
					event,
					direction: isBackKey ? -1 : 1
				});
			}
		})
	});
}, "SliderOrientation"));
var SliderImpl = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderImpl2(props, forwardedRef) {
	const { __scopeSlider, onThumbPointerDown, onSlideStart, onSlideMove, onSlideEnd, onHomeKeyDown, onEndKeyDown, onStepKeyDown, ...sliderProps } = props;
	const context = useSliderContext(SLIDER_NAME, __scopeSlider);
	const isDragging = import_react.useRef(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.span, {
		...sliderProps,
		ref: forwardedRef,
		onKeyDown: composeEventHandlers(props.onKeyDown, (event) => {
			if (event.key === "Home") {
				onHomeKeyDown(event);
				event.preventDefault();
			} else if (event.key === "End") {
				onEndKeyDown(event);
				event.preventDefault();
			} else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
				onStepKeyDown(event);
				event.preventDefault();
			}
		}),
		onPointerDown: composeEventHandlers(props.onPointerDown, (event) => {
			const target = event.target;
			target.setPointerCapture(event.pointerId);
			isDragging.current = true;
			event.preventDefault();
			const thumb = getThumbContainingTarget(context.thumbs, target);
			if (thumb) {
				onThumbPointerDown(event, thumb);
				thumb.focus({
					preventScroll: true,
					focusVisible: false
				});
			} else onSlideStart(event);
		}),
		onPointerMove: composeEventHandlers(props.onPointerMove, (event) => {
			if (event.target.hasPointerCapture(event.pointerId)) onSlideMove(event);
		}),
		onPointerUp: composeEventHandlers(props.onPointerUp, (event) => {
			const target = event.target;
			if (target.hasPointerCapture(event.pointerId)) {
				target.releasePointerCapture(event.pointerId);
				onSlideEnd(event);
				isDragging.current = false;
			}
		}),
		onLostPointerCapture: composeEventHandlers(props.onLostPointerCapture, (event) => {
			if (isDragging.current) onSlideEnd(event);
			isDragging.current = false;
		})
	});
}, "SliderImpl"));
var TRACK_NAME = "SliderTrack";
var SliderTrack = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderTrack2(props, forwardedRef) {
	const { __scopeSlider, ...trackProps } = props;
	const context = useSliderContext(TRACK_NAME, __scopeSlider);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.span, {
		"data-disabled": context.disabled ? "" : void 0,
		"data-orientation": context.orientation,
		...trackProps,
		ref: forwardedRef
	});
}, "SliderTrack"));
var RANGE_NAME = "SliderRange";
var SliderRange = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderRange2(props, forwardedRef) {
	const { __scopeSlider, origin, ...rangeProps } = props;
	const context = useSliderContext(RANGE_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(RANGE_NAME, __scopeSlider);
	const ref = import_react.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, ref);
	const valuesCount = context.values.length;
	const ends = context.values.map((value, index) => {
		const percent = convertValueToPercentage(value, context.min, context.max);
		const thumbSize = context.thumbSizes[index]?.[orientation.size];
		return {
			percent,
			offset: context.thumbAlignment === "edge" && thumbSize ? getThumbCenterOffset(thumbSize, percent) : 0
		};
	});
	if (valuesCount < 2) ends.push({
		percent: convertValueToPercentage(origin ?? context.min, context.min, context.max),
		offset: 0
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.span, {
		"data-orientation": context.orientation,
		"data-disabled": context.disabled ? "" : void 0,
		...rangeProps,
		ref: composedRefs,
		style: {
			...props.style,
			[orientation.startEdge]: getRangeStartEdgePosition(ends),
			[orientation.endEdge]: getRangeEndEdgePosition(ends)
		}
	});
}, "SliderRange"));
var [SliderThumbContextProvider, useSliderThumbContext] = createSliderContext("SliderThumb");
var THUMB_PROVIDER_NAME = "SliderThumbProvider";
function SliderThumbProvider(props) {
	const { __scopeSlider, name, children, internal_do_not_use_render } = props;
	const context = useSliderContext(THUMB_PROVIDER_NAME, __scopeSlider);
	const getItems = useCollection(__scopeSlider);
	const [thumb, setThumb] = import_react.useState(null);
	const index = import_react.useMemo(() => thumb ? getItems().findIndex((item) => item.ref.current === thumb) : -1, [getItems, thumb]);
	const size = useSize(thumb);
	const isFormControl = thumb ? !!context.form || !!thumb.closest("form") : true;
	const value = context.values[index];
	const resolvedName = name ?? (context.name ? context.name + (context.values.length > 1 ? "[]" : "") : void 0);
	const percent = value === void 0 ? 0 : convertValueToPercentage(value, context.min, context.max);
	import_react.useEffect(() => {
		if (thumb) {
			context.thumbs.add(thumb);
			return () => {
				context.thumbs.delete(thumb);
			};
		}
	}, [thumb, context.thumbs]);
	const { thumbAlignment, onThumbSizeChange } = context;
	useLayoutEffect2(() => {
		if (index !== -1 && thumbAlignment === "edge") {
			onThumbSizeChange(index, size);
			return () => {
				onThumbSizeChange(index, void 0);
			};
		}
	}, [
		index,
		size,
		thumbAlignment,
		onThumbSizeChange
	]);
	const thumbContext = {
		value,
		name: resolvedName,
		form: context.form,
		isFormControl,
		index,
		thumb,
		onThumbChange: setThumb,
		percent,
		size
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumbContextProvider, {
		scope: __scopeSlider,
		...thumbContext,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(thumbContext) : children
	});
}
__name(SliderThumbProvider, "SliderThumbProvider");
var THUMB_TRIGGER_NAME = "SliderThumbTrigger";
var SliderThumbTrigger = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderThumbTrigger2(props, forwardedRef) {
	const { __scopeSlider, ...thumbProps } = props;
	const context = useSliderContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const { index, value, percent, size, onThumbChange } = useSliderThumbContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const composedRefs = useComposedRefs(forwardedRef, onThumbChange);
	const label = getLabel(index, context.values.length);
	const orientationSize = size?.[orientation.size];
	const thumbInBoundsOffset = orientationSize && context.thumbAlignment !== "center" ? getThumbInBoundsOffset(orientationSize, percent, orientation.direction) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		style: {
			transform: "var(--radix-slider-thumb-transform)",
			position: "absolute",
			[orientation.startEdge]: `calc(${percent}% + ${thumbInBoundsOffset}px)`
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Collection.ItemSlot, {
			scope: __scopeSlider,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.span, {
				role: "slider",
				"aria-label": props["aria-label"] || label,
				"aria-valuemin": context.min,
				"aria-valuenow": value,
				"aria-valuemax": context.max,
				"aria-orientation": context.orientation,
				"data-orientation": context.orientation,
				"data-disabled": context.disabled ? "" : void 0,
				tabIndex: context.disabled ? void 0 : 0,
				...thumbProps,
				ref: composedRefs,
				style: value === void 0 ? { display: "none" } : props.style,
				onFocus: composeEventHandlers(props.onFocus, () => {
					context.valueIndexToChangeRef.current = index;
				})
			})
		})
	});
}, "SliderThumbTrigger"));
var SliderThumb = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderThumb2(props, forwardedRef) {
	const { __scopeSlider, name, ...thumbProps } = props;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumbProvider, {
		__scopeSlider,
		name,
		internal_do_not_use_render: ({ index, isFormControl }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumbTrigger, {
			...thumbProps,
			ref: forwardedRef,
			__scopeSlider
		}), isFormControl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderBubbleInput, { __scopeSlider }, index) : null] })
	});
}, "SliderThumb"));
var BUBBLE_INPUT_NAME = "SliderBubbleInput";
var SliderBubbleInput = /* @__PURE__ */ import_react.forwardRef(/* @__PURE__ */ __name(function SliderBubbleInput2({ __scopeSlider, onInput, ...props }, forwardedRef) {
	const { index, value, name, form } = useSliderThumbContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const { userRequestedValues } = useSliderContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const ref = import_react.useRef(null);
	const composedRefs = useComposedRefs(ref, forwardedRef);
	const shouldStopInputPropagationRef = import_react.useRef(false);
	const prevValueRef = import_react.useRef(value);
	const handledUserRequestedValuesRef = import_react.useRef(userRequestedValues);
	const prevUserRequestedValuesRef = import_react.useRef(userRequestedValues);
	import_react.useEffect(() => {
		const input = ref.current;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setValue = Object.getOwnPropertyDescriptor(inputProto, "value").set;
		const prevValue = prevValueRef.current;
		const valueChanged = prevValue !== value;
		prevValueRef.current = value;
		const isUserRequestFromThisRender = userRequestedValues !== prevUserRequestedValuesRef.current;
		prevUserRequestedValuesRef.current = userRequestedValues;
		if (valueChanged && setValue) {
			const hasUnhandledUserRequest = userRequestedValues !== handledUserRequestedValuesRef.current;
			handledUserRequestedValuesRef.current = userRequestedValues;
			const requestedValue = userRequestedValues?.[index];
			shouldStopInputPropagationRef.current = !(hasUnhandledUserRequest && (isUserRequestFromThisRender && requestedValue !== prevValue || requestedValue === value));
			const event = new Event("input", { bubbles: true });
			setValue.call(input, value);
			input.dispatchEvent(event);
			shouldStopInputPropagationRef.current = false;
		}
	}, [
		index,
		value,
		userRequestedValues
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Primitive.input, {
		style: { display: "none" },
		name,
		form,
		...props,
		ref: composedRefs,
		defaultValue: value,
		onInput: composeEventHandlers(onInput, (event) => {
			if (shouldStopInputPropagationRef.current) event.stopPropagation();
		})
	});
}, "SliderBubbleInput"));
function getNextSortedValues(prevValues = [], nextValue, atIndex) {
	const nextValues = [...prevValues];
	nextValues[atIndex] = nextValue;
	return nextValues.sort((a, b) => a - b);
}
__name(getNextSortedValues, "getNextSortedValues");
function convertValueToPercentage(value, min, max) {
	const percentage = 100 / (max - min) * (value - min);
	return clamp(percentage, [0, 100]);
}
__name(convertValueToPercentage, "convertValueToPercentage");
function getLabel(index, totalValues) {
	if (totalValues > 2) return `Value ${index + 1} of ${totalValues}`;
	else if (totalValues === 2) return ["Minimum", "Maximum"][index];
	else return;
}
__name(getLabel, "getLabel");
function getThumbContainingTarget(thumbs, target) {
	return [...thumbs].find((thumb) => thumb.contains(target));
}
__name(getThumbContainingTarget, "getThumbContainingTarget");
function getThumbTravel({ startPosition, endPosition }, thumbSize, thumbAlignment) {
	const direction = Math.sign(endPosition - startPosition);
	const fullTravel = [startPosition, endPosition];
	const insetTravel = [startPosition + thumbSize / 2 * direction, endPosition - thumbSize / 2 * direction];
	switch (thumbAlignment) {
		case "edge": return {
			visual: insetTravel,
			pointer: insetTravel
		};
		case "edge-proportional": return {
			visual: insetTravel,
			pointer: fullTravel
		};
		case "center": return {
			visual: fullTravel,
			pointer: fullTravel
		};
		default: return {
			visual: fullTravel,
			pointer: fullTravel
		};
	}
}
__name(getThumbTravel, "getThumbTravel");
function getGrabOffset(pointerPosition, value, { slideBounds, thumbSize, min, max, thumbAlignment }) {
	if (value === void 0 || thumbAlignment === "edge-proportional") return 0;
	const thumbTravel = getThumbTravel(slideBounds, thumbSize, thumbAlignment);
	return pointerPosition - linearScale([min, max], thumbTravel.pointer)(clamp(value, [min, max]));
}
__name(getGrabOffset, "getGrabOffset");
function getClosestThumbIndex(pointerPosition, values, { slideBounds, thumbSizes, min, max, thumbAlignment }) {
	if (values.length === 0) return -1;
	if (values.length === 1) return 0;
	const thumbs = values.map((value, index) => {
		const thumbSize = thumbSizes[index] ?? 0;
		const thumbTravel = getThumbTravel(slideBounds, thumbSize, thumbAlignment);
		const pointerValue = linearScale(thumbTravel.pointer, [min, max])(pointerPosition);
		const thumbCenter = linearScale([min, max], thumbTravel.visual)(value);
		const previousValue = values[index - 1] ?? -Infinity;
		const nextValue = values[index + 1] ?? Infinity;
		return {
			index,
			distance: thumbAlignment === "edge-proportional" ? Math.abs(pointerValue - value) : Math.abs(pointerPosition - thumbCenter) - thumbSize / 2,
			canReachPointer: pointerValue >= previousValue && pointerValue <= nextValue
		};
	});
	const reachableThumbs = thumbs.filter((thumb) => thumb.canReachPointer);
	return (reachableThumbs.length > 0 ? reachableThumbs : thumbs).reduce((closest, thumb) => thumb.distance < closest.distance ? thumb : closest).index;
}
__name(getClosestThumbIndex, "getClosestThumbIndex");
function getThumbInBoundsOffset(width, left, direction) {
	const halfWidth = width / 2;
	return (halfWidth - linearScale([0, 50], [0, halfWidth])(left) * direction) * direction;
}
__name(getThumbInBoundsOffset, "getThumbInBoundsOffset");
function getThumbCenterOffset(thumbSize, percent) {
	return thumbSize / 2 * (50 - percent) / 50;
}
__name(getThumbCenterOffset, "getThumbCenterOffset");
function getRangeStartEdgePosition(ends) {
	if (ends.every((end) => end.offset === 0)) return Math.min(...ends.map((end) => end.percent)) + "%";
	return `min(${ends.map(getRangeEndPosition).join(", ")})`;
}
__name(getRangeStartEdgePosition, "getRangeStartEdgePosition");
function getRangeEndEdgePosition(ends) {
	if (ends.every((end) => end.offset === 0)) return 100 - Math.max(...ends.map((end) => end.percent)) + "%";
	return `calc(100% - max(${ends.map(getRangeEndPosition).join(", ")}))`;
}
__name(getRangeEndEdgePosition, "getRangeEndEdgePosition");
function getRangeEndPosition(end) {
	return end.offset ? `${end.percent}% + ${end.offset}px` : end.percent + "%";
}
__name(getRangeEndPosition, "getRangeEndPosition");
function getStepsBetweenValues(values) {
	return values.slice(0, -1).map((value, index) => values[index + 1] - value);
}
__name(getStepsBetweenValues, "getStepsBetweenValues");
function hasMinStepsBetweenValues(values, minStepsBetweenValues) {
	if (minStepsBetweenValues > 0) {
		const stepsBetweenValues = getStepsBetweenValues(values);
		return Math.min(...stepsBetweenValues) >= minStepsBetweenValues - Math.max(...values.map(Math.abs), minStepsBetweenValues) * Number.EPSILON * 4;
	}
	return true;
}
__name(hasMinStepsBetweenValues, "hasMinStepsBetweenValues");
function linearScale(input, output) {
	return (value) => {
		if (input[0] === input[1] || output[0] === output[1]) return output[0];
		const ratio = (output[1] - output[0]) / (input[1] - input[0]);
		return output[0] + ratio * (value - input[0]);
	};
}
__name(linearScale, "linearScale");
function getDecimalCount(value) {
	if (!Number.isFinite(value)) return 0;
	const str = value.toString();
	if (str.includes("e")) {
		const [coefficient, exponent] = str.split("e");
		const decimalPart2 = coefficient.split(".")[1] || "";
		const exponentNum = Number(exponent);
		return Math.max(0, decimalPart2.length - exponentNum);
	}
	const decimalPart = str.split(".")[1];
	return decimalPart ? decimalPart.length : 0;
}
__name(getDecimalCount, "getDecimalCount");
function roundValue(value, decimalCount) {
	const rounder = Math.pow(10, decimalCount);
	const scaled = value * rounder;
	return Number.isFinite(scaled) ? Math.round(scaled) / rounder : value;
}
__name(roundValue, "roundValue");
function addValues(a, b) {
	const decimalCount = Math.max(getDecimalCount(a), getDecimalCount(b));
	return roundToOperandPrecision(a + b, decimalCount, Math.abs(a) + Math.abs(b));
}
__name(addValues, "addValues");
function multiplyValues(a, b) {
	const decimalCount = getDecimalCount(a) + getDecimalCount(b);
	return roundToOperandPrecision(a * b, decimalCount, Math.abs(a * b));
}
__name(multiplyValues, "multiplyValues");
function roundToOperandPrecision(value, decimalCount, magnitude) {
	if (magnitude * Math.pow(10, decimalCount) >= 0x38d7ea4c68000) return value;
	return roundValue(value, decimalCount);
}
__name(roundToOperandPrecision, "roundToOperandPrecision");
function getNextStepValue(value, { min, step, direction, multiplier }) {
	const decimalCount = Math.max(getDecimalCount(min), getDecimalCount(step));
	const stepsFromMin = (value - min) / step;
	const nearestSteps = Math.round(stepsFromMin);
	const isAligned = roundValue(nearestSteps * step + min, decimalCount) === roundValue(value, decimalCount);
	let nextSteps;
	if (isAligned) nextSteps = nearestSteps + multiplier * direction;
	else if (direction > 0) nextSteps = Math.ceil(stepsFromMin);
	else nextSteps = Math.floor(stepsFromMin);
	return roundValue(nextSteps * step + min, decimalCount);
}
__name(getNextStepValue, "getNextStepValue");
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
//#endregion
export { SliderTrack as i, SliderRange as n, SliderThumb as r, Slider as t };
